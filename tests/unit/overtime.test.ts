import { describe, expect, test } from 'vitest';
import { calculatePayslip, splitHours } from '../../src/payroll/rules.ts';
import { hourly, monthly, payslipInput } from './builders.ts';

describe('overtime boundary', () => {
  test.each([
    { hours: 36.99, overtimePay: 0 },
    { hours: 37, overtimePay: 0 },
    { hours: 37.01, overtimePay: 3 },
    { hours: 37.25, overtimePay: 75 },
    { hours: 38, overtimePay: 300 },
  ])('pays $overtimePay overtime for a $hours hour week at rate 200', ({ hours, overtimePay }) => {
    const payslip = calculatePayslip(payslipInput({ salary: hourly(200), weeklyHours: [hours] }));

    expect(payslip.overtimePay).toBe(overtimePay);
  });

  test('does not let a short week cancel out a long week', () => {
    const payslip = calculatePayslip(payslipInput({ salary: hourly(200), weeklyHours: [42, 32] }));

    expect(payslip).toMatchObject({ basePay: 13800, overtimePay: 1500 });
  });

  test('pays salaried staff overtime on top of the salary', () => {
    const payslip = calculatePayslip(payslipInput({ salary: monthly(19240), weeklyHours: [39] }));

    expect(payslip).toMatchObject({ basePay: 19240, overtimePay: 360, grossPay: 19600 });
  });
});

describe('part-time hours', () => {
  test('pays extra hours up to 37 at the plain rate', () => {
    const payslip = calculatePayslip(
      payslipInput({ salary: monthly(13000, 30), weeklyHours: [35] }),
    );

    expect(payslip).toMatchObject({ additionalPay: 500, overtimePay: 0 });
  });

  test('starts overtime after 37 hours, not after the contracted hours', () => {
    const payslip = calculatePayslip(
      payslipInput({ salary: monthly(13000, 30), weeklyHours: [39] }),
    );

    expect(payslip).toMatchObject({ additionalPay: 700, overtimePay: 300 });
  });

  test('keeps the full salary when fewer than the contracted hours are worked', () => {
    const payslip = calculatePayslip(
      payslipInput({ salary: monthly(13000, 30), weeklyHours: [20] }),
    );

    expect(payslip).toMatchObject({ basePay: 13000, additionalPay: 0 });
  });

  test('splits one week into ordinary, additional and overtime hours', () => {
    const { ordinary, additional, overtime } = splitHours([40], 25);

    expect([ordinary, additional, overtime].map(Number)).toEqual([25, 12, 3]);
  });
});
