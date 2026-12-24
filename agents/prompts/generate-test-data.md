# Prompt: generate payroll edge-case data

---

Generate test data for the fictional payroll rules in `src/payroll/rules.ts`.
The rules are made up. Use invented names only, and no ID or account numbers.

Return a TypeScript array of `PayslipInput` objects (see `src/payroll/types.ts`),
each with a `case` field saying what it covers. Cover:

- part-time monthly salary: under, at and over contracted hours, and over 37
- mid-month start: first day, a weekend day, last working day, after the period
- leap year: February 2028, including a start on 29 February
- overtime boundaries: 36.99, 37 and 37.01 hours; uneven weeks in one month
- tax allowance: taxable pay just under, at and just over it
- rounding: inputs whose unrounded result ends in half a cent, and inputs where the
  rounded payslip lines do not add up to the rounded net pay

For each case give the expected value and the hand calculation behind it, without
running the code. Mark any case where you are unsure. Do not invent rules: if a case
is not covered by the rules file, list it as a question instead.
