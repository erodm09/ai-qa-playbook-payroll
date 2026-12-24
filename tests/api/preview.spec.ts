import { expect, test } from '@playwright/test';

const validBody = {
  salary: { type: 'hourly', rate: 200 },
  period: { year: 2026, month: 3 },
  weeklyHours: [39],
};

test.describe('POST /api/payslips/preview', () => {
  test('calculates a payslip for the posted hours', async ({ request }) => {
    const response = await request.post('/api/payslips/preview', { data: validBody });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ basePay: 7400, overtimePay: 600 });
  });

  const invalidBodies = [
    { problem: 'a salary sent as text', body: { salary: { type: 'hourly', rate: '200' } } },
    { problem: 'a negative rate', body: { salary: { type: 'hourly', rate: -1 } } },
    { problem: 'an unknown salary type', body: { salary: { type: 'daily', rate: 200 } } },
    { problem: 'negative hours', body: { weeklyHours: [-1] } },
    { problem: 'more hours than a week has', body: { weeklyHours: [169] } },
    { problem: 'an impossible start date', body: { startDate: '2026-02-30' } },
    { problem: 'an unknown field', body: { bonus: 500 } },
    { problem: 'a missing period', body: { period: undefined } },
  ];

  for (const { problem, body } of invalidBodies) {
    test(`rejects ${problem} with 400`, async ({ request }) => {
      const response = await request.post('/api/payslips/preview', {
        data: { ...validBody, ...body },
      });

      expect(response.status()).toBe(400);
    });
  }
});
