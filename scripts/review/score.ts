/** Scores one review against what was planted in its test file. */

export interface EvalCase {
  readonly file: string;
  /** Where the file pretends to live, which tells the reviewer its layer. */
  readonly path: string;
  /** A pattern the review must match. `null` means the file has no planted fault. */
  readonly expect: string | null;
  readonly fault: string;
}

export type Outcome = 'caught' | 'missed' | 'quiet' | 'false alarm';

export function score(evalCase: EvalCase, review: string): Outcome {
  const clean = /^\W*no problems found/i.test(review.trim());
  if (evalCase.expect === null) return clean ? 'quiet' : 'false alarm';
  return !clean && new RegExp(evalCase.expect, 'i').test(review) ? 'caught' : 'missed';
}
