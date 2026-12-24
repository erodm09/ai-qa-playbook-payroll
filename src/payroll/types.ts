export type Salary =
  | { readonly type: 'monthly'; readonly amount: number; readonly contractedWeeklyHours: number }
  | { readonly type: 'hourly'; readonly rate: number };

export interface PayPeriod {
  readonly year: number;
  /** 1 = January */
  readonly month: number;
}

export interface PayslipInput {
  readonly salary: Salary;
  readonly period: PayPeriod;
  /** Hours actually worked, one entry per week in the pay period. */
  readonly weeklyHours: readonly number[];
  /** ISO date (YYYY-MM-DD). Set it when employment may start inside the period. */
  readonly startDate?: string;
}

/** All amounts are rounded to 2 decimals. */
export interface Payslip {
  readonly basePay: number;
  readonly additionalPay: number;
  readonly overtimePay: number;
  readonly grossPay: number;
  readonly pension: number;
  readonly incomeTax: number;
  readonly netPay: number;
  /** Set aside for later. It is not part of this month's net pay. */
  readonly holidayPay: number;
}
