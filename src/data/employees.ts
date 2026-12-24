/** Made-up seed data. None of these people exist. */
import type { PayPeriod, Salary } from '../payroll/types.ts';

export interface Employee {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly salary: Salary;
  readonly startDate: string;
  /** Hours worked per week in the seeded pay period. */
  readonly weeklyHours: readonly number[];
}

export const SEEDED_PERIOD: PayPeriod = { year: 2026, month: 3 };

const monthly = (amount: number, contractedWeeklyHours = 37): Salary => ({
  type: 'monthly',
  amount,
  contractedWeeklyHours,
});
const hourly = (rate: number): Salary => ({ type: 'hourly', rate });

export const EMPLOYEES: readonly Employee[] = [
  {
    id: 'e1',
    name: 'Ada Example',
    role: 'Developer, full-time',
    salary: monthly(42000),
    startDate: '2024-01-08',
    weeklyHours: [37, 37, 37, 37],
  },
  {
    id: 'e2',
    name: 'Bo Sample',
    role: 'Support, full-time with overtime',
    salary: monthly(32000),
    startDate: '2023-05-01',
    weeklyHours: [40, 37, 45, 36],
  },
  {
    id: 'e3',
    name: 'Cleo Placeholder',
    role: 'Accountant, part-time (25 h)',
    salary: monthly(24000, 25),
    startDate: '2025-02-03',
    weeklyHours: [25, 30, 25, 25],
  },
  {
    id: 'e4',
    name: 'Dan Fixture',
    role: 'Warehouse, hourly',
    salary: hourly(180),
    startDate: '2025-09-01',
    weeklyHours: [37, 41.5, 32, 37],
  },
  {
    id: 'e5',
    name: 'Eli Mockson',
    role: 'Student assistant, hourly',
    salary: hourly(135.5),
    startDate: '2025-11-03',
    weeklyHours: [12, 15, 10, 12.5],
  },
  {
    id: 'e6',
    name: 'Fay Stubb',
    role: 'Designer, started mid-month',
    salary: monthly(38000),
    startDate: '2026-03-16',
    weeklyHours: [37, 37],
  },
  {
    id: 'e7',
    name: 'Gus Testa',
    role: 'Office assistant, part-time (20 h)',
    salary: monthly(14500, 20),
    startDate: '2024-08-12',
    weeklyHours: [20, 20, 20, 20],
  },
];
