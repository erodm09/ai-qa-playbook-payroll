# AI-drafted test cases (before review)

| Id  | Check                                    | Input                            | Expected         | Layer |
| --- | ---------------------------------------- | -------------------------------- | ---------------- | ----- |
| T1  | Overtime is paid above 37 hours          | hourly 200, week of 39           | gross above 7400 | unit  |
| T2  | No overtime when the month totals 4 x 37 | hourly 200, weeks 42, 32, 37, 37 | overtime 0       | unit  |
| T3  | Salaried overtime                        | monthly 32000, week of 47        | overtime 2993.70 | unit  |
| T4  | Exactly one hour of overtime             | hourly 200, week of 38           | overtime 300     | unit  |
| T5  | Overtime line on the payslip page        | Dan Fixture                      | line is visible  | E2E   |
