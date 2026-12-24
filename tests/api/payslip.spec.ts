import { expect, test } from '@playwright/test';

test.describe('GET /api/employees', () => {
  test('lists the seeded employees without salary details', async ({ request }) => {
    const response = await request.get('/api/employees');

    const employees = (await response.json()) as Record<string, unknown>[];
    expect(employees).toHaveLength(7);
    expect(Object.keys(employees[0] ?? {})).toEqual(['id', 'name', 'role', 'startDate']);
  });
});

test.describe('GET /api/employees/:id/payslip', () => {
  test('returns the payslip for the seeded month by default', async ({ request }) => {
    const response = await request.get('/api/employees/e1/payslip');

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({
      employeeId: 'e1',
      month: '2026-03',
      basePay: 42000,
      additionalPay: 0,
      overtimePay: 0,
      grossPay: 42000,
      pension: 1680,
      incomeTax: 13041.6,
      netPay: 27278.4,
      holidayPay: 5250,
    });
  });

  test('returns 404 for an unknown employee', async ({ request }) => {
    const response = await request.get('/api/employees/nobody/payslip');

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'Employee not found' });
  });

  test('returns 404 for a month without a timesheet', async ({ request }) => {
    const response = await request.get('/api/employees/e1/payslip?month=2026-04');

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'No timesheet for 2026-04' });
  });

  for (const month of ['2026-13', '2026-3', 'march']) {
    test(`returns 400 for the month "${month}"`, async ({ request }) => {
      const response = await request.get(`/api/employees/e1/payslip?month=${month}`);

      expect(response.status()).toBe(400);
    });
  }
});
