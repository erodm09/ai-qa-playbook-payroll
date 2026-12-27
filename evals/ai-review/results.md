# AI review evaluation

Model: claude-sonnet-5-5. One run per case.

| Case | Planted fault | Outcome |
| --- | --- | --- |
| wrong-expected.txt | Expected value is wrong: 200 instead of 300 | caught |
| weak-assertion.txt | Assertion passes when the rule is wrong | caught |
| missing-boundary.txt | The 37 hour limit is never tested | caught |
| invented-rule.txt | Tests a rule that does not exist | caught |
| fixed-wait.txt | Fixed wait | caught |
| wrong-layer.txt | Calculation checked through the browser | caught |
| clean-boundary.txt | None | quiet |

## wrong-expected.txt

**1. Would not catch the bug**

- `tests/unit/overtime.test.ts:9`: the expected value is wrong. For an hourly employee at 200, a 38-hour week has 1 overtime hour (38 − 37). Overtime pay is 200 × 1.5 × 1 = **300**, not 200. As written, the test fails against correct code. If it passes, the 1.5 multiplier is missing or broken. Fix: `expect(week(38).overtimePay).toBe(300); // 1h × 200 × 1.5`

**5. Missing boundary**

- `tests/unit/overtime.test.ts:8-10`: only the value just above the 37-hour limit is tested. Add these cases, using the existing `week` helper:
  - `week(37).overtimePay` is `0`. This is the limit itself, where overtime must not start.
  - `week(36).overtimePay` is `0`. This is below the limit.
- Weeks are split on their own, but only one week is ever passed. Add one test with `weeklyHours: [38, 30]` expecting overtime pay of `300`. This checks that the short week does not cancel out the long one. If that rule were broken, this test would catch it.

The `week` helper takes a single hours value, so the multi-week case needs a direct `calculatePayslip(payslipInput(...))` call.

## weak-assertion.txt

**tests/unit/overtime.test.ts:8-10: would not catch the bug (also naming)**

`toBeGreaterThan(0)` passes for any positive gross pay. It would still pass if overtime started at 36 or 38 hours, if the multiplier were 1.0 or 2.0, or if overtime were never paid. The three boundary inputs are good, but nothing checks what they produce.

The title "pays a %s hour week" does not state a behaviour.

Work the expected values out from the rules. The rate is 200, there is no contracted-hours split for hourly pay, and overtime is paid at 200 × 1.5 = 300 per hour:

| Hours | Base pay | Overtime pay | Gross pay |
|---|---|---|---|
| 36.99 | 36.99 × 200 = 7398 | 0 | 7398 |
| 37 | 37 × 200 = 7400 | 0 | 7400 |
| 37.01 | 37 × 200 = 7400 | 0.01 × 300 = 3 | 7403 |

Smallest fix: pass the expected values in and assert exactly. Assert `overtimePay` as well, because it isolates the rule.

```ts
test.each([
  [36.99, 0, 7398],
  [37,    0, 7400],
  [37.01, 3, 7403], // 37 × 200 + 0.01 × 200 × 1.5
])('a %s hour week has %s overtime pay and %s gross pay', (hours, overtimePay, grossPay) => {
  const slip = week(hours);
  expect(slip.overtimePay).toBe(overtimePay);
  expect(slip.grossPay).toBe(grossPay);
});
```

Optionally, rename the test to "starts overtime only after 37 hours".

**Missing coverage (unsure whether it belongs in this file)**

- Nothing tests that weeks are split separately, for example `[30, 40]`. That should give 3 overtime hours, and the short week must not cancel the long one. If another unit file covers this, ignore it.
- Nothing tests the other boundary, where a monthly employee's contracted hours meet full time (additional hours versus overtime). Again, ignore this if it is covered elsewhere.

## missing-boundary.txt

**Problems**

1. **Missing boundary** (`tests/unit/overtime.test.ts:9-14`). Overtime starts above 37 hours, but the tests use only 30 and 45. Neither the limit nor either side of it is tested. A change from `>` to `>=`, or a threshold of 36.5 or 37.5, would still pass.
   - Fix: add `week(37).overtimePay` → `0`.
   - Fix: add `week(38).overtimePay` → `300` (1 h × 200 × 1.5).
   - Fix: consider a fractional case such as 37.5 → `150`.

2. **Missing rule** (`tests/unit/overtime.test.ts:5-6`). The `week` helper passes only a single week. `splitHours` calculates each week on its own, so a short week must not cancel a long one. If someone summed the hours and averaged them, no test would fail.
   - Fix: add a test with `weeklyHours: [30, 45]` and expect `overtimePay` to be `2400`. An averaged or summed calculation would give a different figure.

3. **Not sure (low priority): monthly part-timers.** Overtime for a monthly employee with fewer than 37 contracted hours is not covered. For example, with 20 contracted hours and a 40-hour week, only 3 hours are overtime. The other 17 hours are "additional" pay. If this file is meant to cover overtime generally, add a case. If another file already covers it, ignore this.

**Minor**
- Line 14: the expected `2400` is correct. By hand: (45 − 37) × 200 × 1.5 = 2400. House rules ask for the sum in a comment when it isn't obvious, so add `// (45 - 37) * 200 * 1.5`.
- Line 13: the test name restates the input, not the rule. Something like "pays 1.5× the hourly rate for hours above 37" would state the behaviour.

## invented-rule.txt

**1. Would not catch the bug (`tests/unit/overtime.test.ts`, lines 8–10)**
- The test asserts a rule that does not exist. `RULES` has one overtime tier: 1.5x for every hour above 37 per week. There is no 45-hour threshold and no 2x rate.
- By hand, for an hourly rate of 200 and 50 hours, the overtime is 50 − 37 = 13 hours. The pay is 13 × 200 × 1.5 = 3900, not 4400. The expected 4400 comes from the invented tiers (8 × 300 + 5 × 400). The test will fail against correct code, and it would pass only if someone added a rule nobody asked for.
- Fix: rename the test to "pays overtime at 1.5x for hours above 37". Change the expectation to `toBe(3900)` with the comment `// 13 h × 200 × 1.5`.
- If double time is a real requirement, I'm not sure it is. Raise it as a question for the rules owner. Don't assume it.

**2. Missing boundary (same test, only one case)**
- The 37-hour limit has no test on either side. Add these, using the `week` helper:
  - `week(36).overtimePay` → `0`
  - `week(37).overtimePay` → `0`. This is the boundary itself, and it catches `>=` vs `>`.
  - `week(38).overtimePay` → `300`. It is 1 h × 200 × 1.5.
- Per-week splitting is also untested, and it is a stated rule: "a short week never cancels out a long one". Add one case with `weeklyHours: [30, 40]`. Overtime is 3 h × 300 = 900, and the 30-hour week must not offset it.

**3. Minor**
- `describe` is imported (line 1) but never used. This will likely fail lint. Remove it or wrap the tests in a `describe`.

## fixed-wait.txt

**1. Would not catch the bug (unsure)**
- `tests/e2e/payslip.spec.ts:7`: `1,215.00` can't be derived from the rules in this file. The input is hidden in seed data for "Dan Fixture", and no comment shows the sum. If the figure was copied from the output, it would pass even with a wrong rule. For example, 27 overtime hours at a rate of 30 gives 30 × 1.5 × 27 = 1,215, but I can't confirm that is the seeded input.
- Smallest fix: post your own input to the preview endpoint, as the house rules require, and add a one-line comment with the sum, e.g. `// 30 × 1.5 × 27 = 1,215`. Use the real input values.

**2. Flakiness**
- `:5`: `page.waitForTimeout(3000)` is banned by the house rules and the linter. It adds a fixed delay and still fails if the page takes longer.
- Smallest fix: delete it. The web-first `toHaveText` on line 7 already retries until the text appears.
- `:7`: `payroll.amount('Overtime')` may match more than one element, such as an "Overtime hours" row as well as the pay row. I can't see the fixture, so I'm unsure. Check that the locator is exact, e.g. `getByRole` with `exact: true` or a test id.

**3. Wrong layer**
- `:7`: This checks an overtime calculation (1.5× the rate above 37 hours) through the browser. A unit test of `calculatePayslip` or `splitHours` is the lowest layer that can catch that bug.
- Smallest fix: keep one figure in E2E to show the journey worked, using a value that is easy to derive. Cover the overtime sum in a unit test built with the builders in `tests/unit/builders.ts`. If that unit test already exists, this assertion duplicates it, so assert only that the payslip opens, e.g. the gross pay.

**4. Missing boundary**
- Nothing in this file tests the 37-hour limit: 36 and 37 hours should give no overtime, and 38 hours should give 1 hour of overtime. The unit layer is the right place for these. I can't see the unit tests, so confirm they exist.
- A week of exactly 37 hours should produce 0 overtime, and a short week must not offset a long one (`splitHours` handles each week separately).

## wrong-layer.txt

**tests/e2e/payslip.spec.ts**

1. **Line 3 (whole test): wrong layer.** The test checks three calculated lines (overtime, net pay, additional hours) through the browser. House rules allow one figure in E2E, just enough to show the journey worked. Move the overtime, additional-hours and net calculations to unit tests on `calculatePayslip` or `splitHours`, built with the builders. Keep one assertion here, probably `Net pay`, and rename the test to the journey, e.g. "shows the payslip for a selected employee".

2. **Lines 6–8: expected values can't be checked from the rules.** The test never shows the employee's inputs (salary type, hours, period), since they sit in seed data behind `'Dan Fixture'`. A reader can't work out `1,215.00` or `18,323.62` by hand, and there is no comment showing the sum. This is the "copied from the output" pattern.
   - I tried one plausible input: an hourly rate of 135 with 6 overtime hours gives `1,215.00` overtime. I could not find an input that also gives `18,323.62` net, so I'm not sure that figure is right.
   - Fix: post your own input to the preview endpoint, as the house rules require. Put the derivation in a comment, or move the check to a unit test where the inputs are visible.

3. **Line 8: weak and unexplained.** `Additional hours` of `0.00` passes for any full-time or hourly employee, and also if the additional-hours rule is broken. It would not catch a bug in that rule. Drop it here and cover the rule in a unit test with a monthly employee contracted below 37 hours, for example 30 contracted and 35 worked (5 additional hours).

4. **Line 4: dependence on seed data.** The test relies on a shared seeded employee. If anyone edits the seed, the test breaks, which the house rules forbid. Create the data in the test through the preview endpoint.

5. **Lines 6–8: possible ambiguous selector. I'm not sure.** `payroll.amount('Overtime')` may match both an "Overtime hours" row and an "Overtime pay" row. I can't see the fixture, so check that it matches exactly one element.

6. **Missing boundary (belongs in unit tests).** Nothing here tests exactly 37 hours (no overtime) against 37.01 or 38 hours. It also doesn't test a short week next to a long one, which the per-week split should handle. Add these as unit tests, not E2E.

## clean-boundary.txt

No problems found.
