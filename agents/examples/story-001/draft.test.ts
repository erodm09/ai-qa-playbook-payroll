// First draft, kept as written. It contains mistakes: see 03-review-notes.md.
import { describe, expect, test } from 'vitest';
import { calculatePayslip } from '../../../src/payroll/rules.ts';
import type { PayslipInput } from '../../../src/payroll/types.ts';

const period = { year: 2026, month: 3 };
const hourly200 = { type: 'hourly', rate: 200 } as const;

const pay = (salary: PayslipInput['salary'], weeklyHours: number[]) =>
  calculatePayslip({ salary, period, weeklyHours });

describe('overtime (draft)', () => {
  test('T1 pays overtime above 37 hours', () => {
    expect(pay(hourly200, [39]).grossPay).toBeGreaterThan(7400);
  });

  test('T2 pays no overtime when the month totals 148 hours', () => {
    expect(pay(hourly200, [42, 32, 37, 37]).overtimePay).toBe(0);
  });

  test('T3 pays salaried overtime', () => {
    const salary = { type: 'monthly', amount: 32000, contractedWeeklyHours: 37 } as const;

    // hourly rate 199.58, 10 hours at 1.5x
    expect(pay(salary, [47]).overtimePay).toBe(2993.7);
  });

  test('T4 pays one hour of overtime', () => {
    expect(pay(hourly200, [38]).overtimePay).toBe(300);
  });
});
