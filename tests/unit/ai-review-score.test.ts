import { describe, expect, test } from 'vitest';
import { score } from '../../scripts/review/score.ts';

const faulty = { file: 'a', path: 'tests/a.ts', expect: 'sleep', fault: 'Fixed wait' };
const clean = { ...faulty, expect: null, fault: 'None' };

describe('AI review scoring', () => {
  test.each([
    { evalCase: faulty, review: 'Line 5: a sleep.', outcome: 'caught' },
    { evalCase: faulty, review: 'Line 5: weak assertion.', outcome: 'missed' },
    { evalCase: faulty, review: 'No problems found. No sleep.', outcome: 'missed' },
    { evalCase: clean, review: 'No problems found', outcome: 'quiet' },
    { evalCase: clean, review: 'Line 5: a sleep.', outcome: 'false alarm' },
  ])('scores "$review" as $outcome', ({ evalCase, review, outcome }) => {
    expect(score(evalCase, review)).toBe(outcome);
  });
});
