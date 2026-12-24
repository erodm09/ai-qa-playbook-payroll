import { describe, expect, test } from 'vitest';
import { calculatePayslip, roundMoney } from '../../src/payroll/rules.ts';
import { hourly, monthly, payslipInput } from './builders.ts';

describe('rounding', () => {
  test.each([
    { amount: 1.004, rounded: 1 },
    { amount: 1.005, rounded: 1.01 },
    { amount: 2.675, rounded: 2.68 },
    { amount: 0.1 + 0.2, rounded: 0.3 },
  ])('rounds $amount half up to $rounded', ({ amount, rounded }) => {
    expect(roundMoney(amount)).toBe(rounded);
  });

  test('does not round the hourly rate before multiplying', () => {
    // 100 overtime hours at 10000 * 12 / 1924 = 62.3700...; rounding the rate first gives 9355.50
    const payslip = calculatePayslip(
      payslipInput({ salary: monthly(10000), weeklyHours: Array<number>(5).fill(57) }),
    );

    expect(payslip.overtimePay).toBe(9355.51);
  });

  test('rounds a half cent of holiday pay up', () => {
    // 0.5 h * 200.08 = 100.04; 12.5% = 12.505
    const payslip = calculatePayslip(payslipInput({ salary: hourly(200.08), weeklyHours: [0.5] }));

    expect(payslip.holidayPay).toBe(12.51);
  });

  // A known result of rounding only at the end: see the note in the README.
  test('can show lines that differ from net pay by 0.01', () => {
    const payslip = calculatePayslip(payslipInput({ salary: monthly(20000.04) }));

    expect(payslip).toMatchObject({
      grossPay: 20000.04,
      pension: 800,
      incomeTax: 5016.01,
      netPay: 14184.02,
    });
  });
});
