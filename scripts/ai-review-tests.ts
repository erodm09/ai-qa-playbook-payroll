/**
 * Sends the test files changed in a pull request to Claude and posts the review as a comment.
 * Needs ANTHROPIC_API_KEY. Without it the script says so and exits successfully.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { DEFAULT_MODEL, reviewFiles } from './review/claude.ts';
import { formatComment, isTestFile } from './review/content.ts';
import { postComment } from './review/github.ts';

function changedTestFiles(baseRef: string): string[] {
  const output = execFileSync(
    'git',
    ['diff', '--name-only', '--diff-filter=AMR', `${baseRef}...HEAD`],
    { encoding: 'utf8' },
  );
  return output.split('\n').filter(isTestFile);
}

async function main(): Promise<void> {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('AI review skipped: ANTHROPIC_API_KEY is not set.');
    return;
  }

  const paths = changedTestFiles(process.env.BASE_REF ?? 'origin/main');
  if (paths.length === 0) {
    console.log('AI review skipped: no test files changed.');
    return;
  }

  const model = process.env.AI_MODEL ?? DEFAULT_MODEL;
  const files = paths.map((path) => ({ path, content: readFileSync(path, 'utf8') }));
  const comment = formatComment(await reviewFiles(model, files), model);

  const { GITHUB_REPOSITORY, PR_NUMBER, GITHUB_TOKEN } = process.env;
  if (GITHUB_REPOSITORY && PR_NUMBER && GITHUB_TOKEN) {
    await postComment(
      { repository: GITHUB_REPOSITORY, pullRequest: PR_NUMBER, token: GITHUB_TOKEN },
      comment,
    );
    console.log(`AI review posted on pull request ${PR_NUMBER}.`);
  } else {
    console.log(comment);
  }
}

await main();
