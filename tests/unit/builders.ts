import type { PayslipInput, Salary } from '../../src/payroll/types.ts';

export const hourly = (rate = 200): Salary => ({ type: 'hourly', rate });

export const monthly = (amount: number, contractedWeeklyHours = 37): Salary => ({
  type: 'monthly',
  amount,
  contractedWeeklyHours,
});

/** A March 2026 payslip input with no hours. Override only what the test is about. */
export const payslipInput = (overrides: Partial<PayslipInput> = {}): PayslipInput => ({
  salary: monthly(30000),
  period: { year: 2026, month: 3 },
  weeklyHours: [],
  ...overrides,
});
