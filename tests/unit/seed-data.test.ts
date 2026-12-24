import { describe, expect, test } from 'vitest';
import { findPayslip, SEEDED_MONTH } from '../../src/api/payslips.ts';
import { EMPLOYEES } from '../../src/data/employees.ts';

describe('seed data', () => {
  test('has a unique id for every employee', () => {
    expect(new Set(EMPLOYEES.map(({ id }) => id)).size).toBe(EMPLOYEES.length);
  });

  test.each(EMPLOYEES)('$name has a payslip for the seeded month', ({ id }) => {
    expect(findPayslip(id, SEEDED_MONTH).found).toBe(true);
  });
});
