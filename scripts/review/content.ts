/** Pure helpers for the AI test review, kept apart so they can be unit tested. */

export const isTestFile = (path: string): boolean =>
  path.startsWith('tests/') && path.endsWith('.ts');

export interface SourceFile {
  readonly path: string;
  readonly content: string;
}

export interface ReviewContext {
  readonly houseRules: string;
  /** Source of the payroll rules, so the review can check expected values. */
  readonly payrollRules: string;
}

export function buildReviewRequest(context: ReviewContext, files: readonly SourceFile[]): string {
  const changed = files
    .map(({ path, content }) => `<file path="${path}">\n${content}\n</file>`)
    .join('\n\n');
  return [
    `<house_rules>\n${context.houseRules}\n</house_rules>`,
    `<payroll_rules>\n${context.payrollRules}\n</payroll_rules>`,
    changed,
  ].join('\n\n');
}

/** The review is model output, so it must not be able to notify people with @mentions. */
export function formatComment(review: string, model: string): string {
  const safe = review.replaceAll('@', '@\u200b');
  return `### AI test review\n\n${safe}\n\n<sub>Written by ${model}. Advice only: it does not approve or block this pull request.</sub>`;
}
