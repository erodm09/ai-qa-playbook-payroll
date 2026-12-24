/**
 * Sends the test files changed in a pull request to Claude and posts the review as a comment.
 * Needs ANTHROPIC_API_KEY. Without it the script says so and exits successfully.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { buildReviewRequest, formatComment, isTestFile } from './review/content.ts';
import { postComment } from './review/github.ts';

const DEFAULT_MODEL = 'claude-sonnet-5-5';

function changedTestFiles(baseRef: string): string[] {
  const output = execFileSync(
    'git',
    ['diff', '--name-only', '--diff-filter=AMR', `${baseRef}...HEAD`],
    { encoding: 'utf8' },
  );
  return output.split('\n').filter(isTestFile);
}

async function review(model: string, system: string, request: string): Promise<string> {
  const message = await new Anthropic().messages.create({
    model,
    max_tokens: 16000,
    system,
    messages: [{ role: 'user', content: request }],
  });
  if (message.stop_reason !== 'end_turn') {
    throw new Error(`The review did not finish (stop_reason: ${String(message.stop_reason)})`);
  }
  return message.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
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
  const request = buildReviewRequest(
    readFileSync('agents/CLAUDE.md', 'utf8'),
    paths.map((path) => ({ path, content: readFileSync(path, 'utf8') })),
  );
  const prompt = readFileSync('agents/prompts/review-tests.md', 'utf8');
  const comment = formatComment(await review(model, prompt, request), model);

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
