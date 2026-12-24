const MONTH_PATTERN = '^\\d{4}-(0[1-9]|1[0-2])$';

export const monthQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: { month: { type: 'string', pattern: MONTH_PATTERN } },
} as const;

const positiveAmount = { type: 'number', exclusiveMinimum: 0 } as const;

export const previewBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['salary', 'period', 'weeklyHours'],
  properties: {
    salary: {
      oneOf: [
        {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'amount', 'contractedWeeklyHours'],
          properties: {
            type: { const: 'monthly' },
            amount: positiveAmount,
            contractedWeeklyHours: { type: 'number', exclusiveMinimum: 0, maximum: 37 },
          },
        },
        {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'rate'],
          properties: { type: { const: 'hourly' }, rate: positiveAmount },
        },
      ],
    },
    period: {
      type: 'object',
      additionalProperties: false,
      required: ['year', 'month'],
      properties: {
        year: { type: 'integer', minimum: 2000, maximum: 2100 },
        month: { type: 'integer', minimum: 1, maximum: 12 },
      },
    },
    weeklyHours: {
      type: 'array',
      maxItems: 6,
      items: { type: 'number', minimum: 0, maximum: 168 },
    },
    startDate: { type: 'string', format: 'date' },
  },
} as const;
