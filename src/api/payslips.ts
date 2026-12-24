import { EMPLOYEES, SEEDED_PERIOD, type Employee } from '../data/employees.ts';
import { calculatePayslip, employedShare } from '../payroll/rules.ts';
import type { PayPeriod, Payslip } from '../payroll/types.ts';

export const toMonthKey = ({ year, month }: PayPeriod): string =>
  `${year}-${String(month).padStart(2, '0')}`;

export const SEEDED_MONTH = toMonthKey(SEEDED_PERIOD);

export type PayslipLookup =
  | { readonly found: true; readonly employee: Employee; readonly payslip: Payslip }
  | { readonly found: false; readonly reason: string };

export function findPayslip(employeeId: string, month: string): PayslipLookup {
  const employee = EMPLOYEES.find((candidate) => candidate.id === employeeId);
  if (!employee) return { found: false, reason: 'Employee not found' };

  const notEmployed = employedShare(SEEDED_PERIOD, employee.startDate).isZero();
  if (month !== SEEDED_MONTH || notEmployed) {
    return { found: false, reason: `No timesheet for ${month}` };
  }

  const payslip = calculatePayslip({
    salary: employee.salary,
    period: SEEDED_PERIOD,
    weeklyHours: employee.weeklyHours,
    startDate: employee.startDate,
  });
  return { found: true, employee, payslip };
}
