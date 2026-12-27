/**
 * Measures the AI review on test files with planted faults. Needs ANTHROPIC_API_KEY.
 * The score is a keyword match, so read the full reviews before trusting it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { DEFAULT_MODEL, reviewFiles } from './review/claude.ts';
import { score, type EvalCase } from './review/score.ts';

const ROOT = 'evals/ai-review';

async function main(): Promise<void> {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Set ANTHROPIC_API_KEY to run the evaluation.');
    process.exitCode = 1;
    return;
  }
  const model = process.env.AI_MODEL ?? DEFAULT_MODEL;
  const cases = JSON.parse(readFileSync(`${ROOT}/cases.json`, 'utf8')) as EvalCase[];
  const rows: string[] = [];
  const reviews: string[] = [];

  for (const evalCase of cases) {
    const content = readFileSync(`${ROOT}/cases/${evalCase.file}`, 'utf8');
    const review = await reviewFiles(model, [{ path: evalCase.path, content }]);
    const outcome = score(evalCase, review);
    console.log(`${outcome.padEnd(12)} ${evalCase.file}`);
    rows.push(`| ${evalCase.file} | ${evalCase.fault} | ${outcome} |`);
    reviews.push(`## ${evalCase.file}\n\n${review}`);
  }

  const table = ['| Case | Planted fault | Outcome |', '| --- | --- | --- |', ...rows].join('\n');
  writeFileSync(
    `${ROOT}/results.md`,
    `# AI review evaluation\n\nModel: ${model}. One run per case.\n\n${table}\n\n${reviews.join('\n\n')}\n`,
  );
}

await main();
