import { describe, expect, test } from 'vitest';
import { calculatePayslip, hourlyRate } from '../../src/payroll/rules.ts';
import { hourly, monthly, payslipInput } from './builders.ts';

describe('gross pay: hourly salary', () => {
  test('pays the rate for every hour worked up to full time', () => {
    const payslip = calculatePayslip(payslipInput({ salary: hourly(200), weeklyHours: [37, 30] }));

    expect(payslip).toMatchObject({ basePay: 13400, overtimePay: 0, grossPay: 13400 });
  });

  test('pays nothing when no hours were worked', () => {
    const payslip = calculatePayslip(payslipInput({ salary: hourly(200) }));

    expect(payslip).toMatchObject({ grossPay: 0, netPay: 0 });
  });
});

describe('gross pay: monthly salary', () => {
  test('pays the full salary whatever the number of weeks', () => {
    const payslip = calculatePayslip(payslipInput({ salary: monthly(30000), weeklyHours: [37] }));

    expect(payslip.basePay).toBe(30000);
  });

  test('derives the hourly rate from a full-time salary', () => {
    expect(hourlyRate(monthly(19240)).toNumber()).toBe(120);
  });

  test('derives the hourly rate from a part-time salary and its contracted hours', () => {
    expect(hourlyRate(monthly(13000, 30)).toNumber()).toBe(100);
  });
});
