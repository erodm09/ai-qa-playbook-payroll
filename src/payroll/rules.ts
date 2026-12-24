/**
 * FICTIONAL PAYROLL RULES.
 *
 * These rules are made up for this demo. They are NOT Danish, Swedish or Norwegian
 * payroll law, or the law of any other country. Do not use them to pay anyone.
 *
 * Money is calculated with Decimal and rounded once, when the payslip is returned.
 */
import { Decimal } from 'decimal.js';
import type { PayPeriod, Payslip, PayslipInput, Salary } from './types.ts';

export const RULES = {
  fullTimeWeeklyHours: 37,
  overtimeMultiplier: 1.5,
  incomeTaxRate: 0.38,
  monthlyTaxAllowance: 6000,
  employeePensionRate: 0.04,
  holidayPayRate: 0.125,
} as const;

/** Monday to Friday. This demo has no public holidays. */
export function workingDays(period: PayPeriod, fromDay = 1): number {
  const daysInMonth = new Date(Date.UTC(period.year, period.month, 0)).getUTCDate();
  let count = 0;
  for (let day = fromDay; day <= daysInMonth; day++) {
    const weekday = new Date(Date.UTC(period.year, period.month - 1, day)).getUTCDay();
    if (weekday !== 0 && weekday !== 6) count++;
  }
  return count;
}

/** Share of the period's working days that fall on or after the start date. */
export function employedShare(period: PayPeriod, startDate?: string): Decimal {
  if (startDate === undefined) return new Decimal(1);

  const periodKey = `${period.year}-${String(period.month).padStart(2, '0')}`;
  const startMonth = startDate.slice(0, 7);
  if (startMonth < periodKey) return new Decimal(1);
  if (startMonth > periodKey) return new Decimal(0);

  const startDay = Number(startDate.slice(8, 10));
  return new Decimal(workingDays(period, startDay)).div(workingDays(period));
}

export function hourlyRate(salary: Salary): Decimal {
  if (salary.type === 'hourly') return new Decimal(salary.rate);

  // Yearly salary over yearly hours. Dividing last keeps exact cases exact.
  const yearlyHours = new Decimal(salary.contractedWeeklyHours).times(52);
  return new Decimal(salary.amount).times(12).div(yearlyHours);
}

interface Hours {
  /** Up to the contracted hours. */
  readonly ordinary: Decimal;
  /** Above the contracted hours, up to full time. */
  readonly additional: Decimal;
  /** Above full time. */
  readonly overtime: Decimal;
}

/** Splits each week on its own: a short week never cancels out a long one. */
export function splitHours(weeklyHours: readonly number[], contracted: number): Hours {
  const { fullTimeWeeklyHours: fullTime } = RULES;
  let ordinary = new Decimal(0);
  let additional = new Decimal(0);
  let overtime = new Decimal(0);

  for (const hours of weeklyHours) {
    ordinary = ordinary.plus(Decimal.min(hours, contracted));
    additional = additional.plus(Decimal.max(Decimal.min(hours, fullTime).minus(contracted), 0));
    overtime = overtime.plus(Decimal.max(new Decimal(hours).minus(fullTime), 0));
  }
  return { ordinary, additional, overtime };
}

export function incomeTax(taxableIncome: Decimal.Value): Decimal {
  const aboveAllowance = new Decimal(taxableIncome).minus(RULES.monthlyTaxAllowance);
  return Decimal.max(aboveAllowance, 0).times(RULES.incomeTaxRate);
}

export function roundMoney(amount: Decimal.Value): number {
  return new Decimal(amount).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();
}

export function calculatePayslip(input: PayslipInput): Payslip {
  const { salary, period, weeklyHours, startDate } = input;
  const contracted =
    salary.type === 'monthly' ? salary.contractedWeeklyHours : RULES.fullTimeWeeklyHours;
  const hours = splitHours(weeklyHours, contracted);
  const rate = hourlyRate(salary);

  const basePay =
    salary.type === 'monthly'
      ? new Decimal(salary.amount).times(employedShare(period, startDate))
      : rate.times(hours.ordinary);
  const additionalPay = rate.times(hours.additional);
  const overtimePay = rate.times(RULES.overtimeMultiplier).times(hours.overtime);
  const grossPay = basePay.plus(additionalPay).plus(overtimePay);
  // Pension comes off before tax.
  const pension = grossPay.times(RULES.employeePensionRate);
  const tax = incomeTax(grossPay.minus(pension));

  return {
    basePay: roundMoney(basePay),
    additionalPay: roundMoney(additionalPay),
    overtimePay: roundMoney(overtimePay),
    grossPay: roundMoney(grossPay),
    pension: roundMoney(pension),
    incomeTax: roundMoney(tax),
    netPay: roundMoney(grossPay.minus(pension).minus(tax)),
    holidayPay: roundMoney(grossPay.times(RULES.holidayPayRate)),
  };
}
