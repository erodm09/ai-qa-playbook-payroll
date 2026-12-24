# Final tests

They live in the test suite, not in a copy here, so they cannot drift.

| Acceptance criterion     | Tests                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Counted week by week     | [`overtime.test.ts`](../../../tests/unit/overtime.test.ts): short week does not cancel long week                         |
| 37 is not overtime       | same file: boundary table (36.99, 37, 37.01, 38)                                                                         |
| Hourly and salaried      | same file: salaried overtime, part-time hours                                                                            |
| Rate derived from salary | [`gross-pay.test.ts`](../../../tests/unit/gross-pay.test.ts); [`rounding.test.ts`](../../../tests/unit/rounding.test.ts) |
| Own line on the payslip  | [`payslip.spec.ts`](../../../tests/e2e/payslip.spec.ts): payslip with overtime                                           |
