import { describe, expect, test } from 'vitest';
import { buildReviewRequest, formatComment, isTestFile } from '../../scripts/review/content.ts';

describe('AI review helpers', () => {
  test.each([
    { path: 'tests/unit/overtime.test.ts', expected: true },
    { path: 'tests/e2e/pages/payroll-page.ts', expected: true },
    { path: 'src/payroll/rules.ts', expected: false },
    { path: 'tests/README.md', expected: false },
  ])('treats $path as a test file: $expected', ({ path, expected }) => {
    expect(isTestFile(path)).toBe(expected);
  });

  test('stops the review from mentioning people', () => {
    expect(formatComment('ask @someone', 'model-x')).not.toContain('@someone');
  });
});

test('gives the reviewer the payroll rules', () => {
  const request = buildReviewRequest({ houseRules: 'house', payrollRules: 'overtime: 1.5' }, []);

  expect(request).toContain('<payroll_rules>\novertime: 1.5\n</payroll_rules>');
});
