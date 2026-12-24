# Review notes

## Mistake 1: overtime counted per month (T2), rejected

The draft added up four weeks, got 148, compared it with 4 x 37 and expected no overtime.
The story says overtime is counted week by week, so the 42 hour week earns 5 hours of it.

- **Caught by:** running it. Expected 0, received 1500.
- **Why it matters:** the tempting "fix" is to change the code. That would underpay people.
- **Now:** "does not let a short week cancel out a long week".

## Mistake 2: hourly rate rounded too early (T3), changed

The draft rounded 199.5842 to 199.58 and then multiplied, expecting 2993.70.
The rules round once, at the end, which gives 2993.76.

- **Caught by:** running it, then working the sum out by hand to see which side was wrong.
- **Now:** the salaried example uses a salary that divides exactly (19240 gives 120.00),
  and rounding has its own test.

## Mistake 3: assertion that cannot fail (T1), rejected

`grossPay > 7400` passes for any payment for the two extra hours, including no premium.

- **Caught by:** review, then proved by setting the multiplier to 1.0 in `rules.ts`.
  The draft test still passed. Six of the final unit tests failed, as they should.
- **Lesson:** a passing test proves nothing until you have seen what makes it fail.

## Kept

- T4 (one hour of overtime, exact amount). It became one row of the boundary table.

## Added, because the draft missed them

- The boundary itself (37) and both sides of it (36.99 and 37.01).
- Salaried and part-time staff, including overtime starting at 37 rather than at contracted hours.

## Moved or dropped

- T5: "the line is visible" would pass with a wrong amount. The E2E test checks the exact figure.

## Open questions for the product owner

- A week that spans two months: which pay period gets the overtime? The demo avoids this by
  taking hours per week inside the period. A real system could not.
