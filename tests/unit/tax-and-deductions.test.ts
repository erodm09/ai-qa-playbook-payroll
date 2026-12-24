import { describe, expect, test } from 'vitest';
import { calculatePayslip, incomeTax } from '../../src/payroll/rules.ts';
import { monthly, payslipInput } from './builders.ts';

describe('income tax', () => {
  test.each([
    { taxable: 0, tax: 0 },
    { taxable: 5999.99, tax: 0 },
    { taxable: 6000, tax: 0 },
    { taxable: 6001, tax: 0.38 },
    { taxable: 16000, tax: 3800 },
  ])('charges $tax on a taxable income of $taxable', ({ taxable, tax }) => {
    expect(incomeTax(taxable).toNumber()).toBe(tax);
  });
});

describe('deductions', () => {
  const payslip = calculatePayslip(payslipInput({ salary: monthly(30000) }));

  test('takes 4% employee pension from gross pay', () => {
    expect(payslip.pension).toBe(1200);
  });

  test('taxes pay after pension has been taken off', () => {
    // (30000 - 1200 - 6000) * 38%
    expect(payslip.incomeTax).toBe(8664);
  });

  test('pays gross minus pension and tax', () => {
    expect(payslip.netPay).toBe(20136);
  });

  test('sets aside 12.5% holiday pay without adding it to net pay', () => {
    expect(payslip).toMatchObject({ holidayPay: 3750, netPay: 20136 });
  });
});
