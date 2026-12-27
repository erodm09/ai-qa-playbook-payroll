/** The one place that calls the model, shared by the CI review and its evaluation. */
import { readFileSync } from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { buildReviewRequest, type SourceFile } from './content.ts';

export const DEFAULT_MODEL = 'claude-sonnet-5-5';

export async function reviewFiles(model: string, files: readonly SourceFile[]): Promise<string> {
  const request = buildReviewRequest(
    {
      houseRules: readFileSync('agents/CLAUDE.md', 'utf8'),
      payrollRules: readFileSync('src/payroll/rules.ts', 'utf8'),
    },
    files,
  );
  const message = await new Anthropic().messages.create({
    model,
    max_tokens: 16000,
    system: readFileSync('agents/prompts/review-tests.md', 'utf8'),
    messages: [{ role: 'user', content: request }],
  });
  if (message.stop_reason !== 'end_turn') {
    throw new Error(`The review did not finish (stop_reason: ${String(message.stop_reason)})`);
  }
  return message.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
}
