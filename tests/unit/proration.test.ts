import { describe, expect, test } from 'vitest';
import { calculatePayslip, employedShare, workingDays } from '../../src/payroll/rules.ts';
import { hourly, monthly, payslipInput } from './builders.ts';

const march2026 = { year: 2026, month: 3 };

describe('working days', () => {
  test.each([
    { name: 'March 2026', period: march2026, days: 22 },
    { name: 'February 2026', period: { year: 2026, month: 2 }, days: 20 },
    { name: 'leap February 2028', period: { year: 2028, month: 2 }, days: 21 },
    { name: 'December 2026', period: { year: 2026, month: 12 }, days: 23 },
  ])('counts $days working days in $name', ({ period, days }) => {
    expect(workingDays(period)).toBe(days);
  });
});

describe('mid-month start', () => {
  test.each([
    { case: 'no start date is given', startDate: undefined, share: 1 },
    { case: 'they started in an earlier month', startDate: '2026-02-27', share: 1 },
    { case: 'they start on the first of the month', startDate: '2026-03-01', share: 1 },
    { case: 'they start after the period', startDate: '2026-04-01', share: 0 },
  ])('employed share is $share when $case', ({ startDate, share }) => {
    expect(employedShare(march2026, startDate).toNumber()).toBe(share);
  });

  test('pro-rates a monthly salary by working days', () => {
    // 12 of 22 working days
    const payslip = calculatePayslip(
      payslipInput({ salary: monthly(22000), startDate: '2026-03-16' }),
    );

    expect(payslip.basePay).toBe(12000);
  });

  test('counts 29 February when pro-rating in a leap year', () => {
    // Tuesday 29 February 2028 is 1 of 21 working days
    const payslip = calculatePayslip(
      payslipInput({
        salary: monthly(21000),
        period: { year: 2028, month: 2 },
        startDate: '2028-02-29',
      }),
    );

    expect(payslip.basePay).toBe(1000);
  });

  test('does not pro-rate hourly pay, because hours already reflect the start date', () => {
    const payslip = calculatePayslip(
      payslipInput({ salary: hourly(200), weeklyHours: [10], startDate: '2026-03-30' }),
    );

    expect(payslip.basePay).toBe(2000);
  });
});
