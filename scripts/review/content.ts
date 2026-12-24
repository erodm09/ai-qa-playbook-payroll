/** Pure helpers for the AI test review, kept apart so they can be unit tested. */

export const isTestFile = (path: string): boolean =>
  path.startsWith('tests/') && path.endsWith('.ts');

export interface SourceFile {
  readonly path: string;
  readonly content: string;
}

export function buildReviewRequest(houseRules: string, files: readonly SourceFile[]): string {
  const changed = files
    .map(({ path, content }) => `<file path="${path}">\n${content}\n</file>`)
    .join('\n\n');
  return `<house_rules>\n${houseRules}\n</house_rules>\n\n${changed}`;
}

/** The review is model output, so it must not be able to notify people with @mentions. */
export function formatComment(review: string, model: string): string {
  const safe = review.replaceAll('@', '@\u200b');
  return `### AI test review\n\n${safe}\n\n<sub>Written by ${model}. Advice only: it does not approve or block this pull request.</sub>`;
}
