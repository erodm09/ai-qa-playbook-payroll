# Writing a good test: a one-page guide for developers

## Pick the layer first

Use the lowest layer that can catch the bug.

| Question                                                      | Layer                      |
| ------------------------------------------------------------- | -------------------------- |
| Is a calculation or a rule right?                             | Unit (Vitest)              |
| Does the endpoint accept, reject and return the right things? | API (Playwright `request`) |
| Can a user finish a task in the browser?                      | E2E (Playwright)           |

## What a good test looks like

It has a name that states the behaviour, sets up only what it needs, does one thing,
and checks an exact result.

```ts
import { expect, test } from './fixtures.ts';

test('a payroll admin opens a payslip with overtime', async ({ payroll }) => {
  await payroll.selectEmployee('Dan Fixture');

  await expect(payroll.amount('Overtime')).toHaveText('1,215.00');
});
```

The fixture opens the page. The page object (`pages/payroll-page.ts`) holds the selectors,
found by role and label, as a user would find things.

## 5 common mistakes

1. **Sleeping.** `await page.waitForTimeout(2000)` is slow and still fails on a slow day.
   Assert what you are waiting for: `await expect(locator).toHaveText('...')`.
2. **Checking too little.** `toBeVisible()` or `toBeGreaterThan(0)` passes with a wrong amount.
   Check the exact value.
3. **Copying the output into the expected value.** That records the bug. Work it out from the rule.
4. **Testing rules through the browser.** Twenty overtime cases belong in unit tests.
5. **Selecting by CSS or position.** `div > td:nth-child(2)` breaks on a layout change.
   Use `getByRole` and `getByLabel`.

## Before you open a pull request

Break the code on purpose and watch your test fail. Then run `npm test`,
and `npm run test:e2e` if you touched the page.

House rules in full: [`agents/CLAUDE.md`](../agents/CLAUDE.md).
