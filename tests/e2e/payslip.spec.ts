import { expect, test } from './fixtures.ts';

test('a payroll admin sees every employee', async ({ payroll }) => {
  await expect(payroll.heading).toBeVisible();
  await expect(payroll.employeeLinks).toHaveCount(7);
});

test('a payroll admin opens a payslip with overtime', async ({ payroll }) => {
  await payroll.selectEmployee('Dan Fixture');

  await expect(payroll.amount('Overtime')).toHaveText('1,215.00');
  await expect(payroll.amount('Net pay')).toHaveText('18,323.62');
});

test('a payroll admin sees why a new starter is paid less', async ({ payroll }) => {
  await payroll.selectEmployee('Fay Stubb');

  await expect(payroll.payslip).toContainText('Started 2026-03-16');
  await expect(payroll.amount('Base pay')).toHaveText('20,727.27');
});

test('a payroll admin switches from one employee to another', async ({ payroll }) => {
  await payroll.selectEmployee('Ada Example');
  await expect(payroll.amount('Net pay')).toHaveText('27,278.40');

  await payroll.selectEmployee('Cleo Placeholder');

  await expect(payroll.amount('Additional hours')).toHaveText('1,107.69');
  await expect(payroll.amount('Net pay')).toHaveText('17,224.10');
});

test('a payroll admin is told when a month has no timesheet', async ({ payroll }) => {
  await payroll.selectEmployee('Ada Example');

  await payroll.showMonth('2026-04');

  await expect(payroll.alert).toHaveText('No timesheet for 2026-04');
});
