# AI-assisted QA playbook (fictional payroll app)

**Video walkthrough (3 minutes):** [VIDEO LINK]

[![PR checks](https://github.com/erodm09/ai-qa-playbook-payroll/actions/workflows/pr.yml/badge.svg)](https://github.com/erodm09/ai-qa-playbook-payroll/actions/workflows/pr.yml)
[![Nightly regression](https://github.com/erodm09/ai-qa-playbook-payroll/actions/workflows/nightly.yml/badge.svg)](https://github.com/erodm09/ai-qa-playbook-payroll/actions/workflows/nightly.yml)

This repo shows how I would run AI-assisted QA as a QA Engineering Lead: a small payroll app,
a test pyramid around it, rules and prompts for AI agents with a person reviewing their work,
and CI that gates pull requests. The repo itself was built with AI help (Claude Code).

> **The payroll rules are made up.** They are not Danish, Swedish or Norwegian payroll law,
> or anyone else's. The people and companies are not real either.

![Playwright HTML report with API and end-to-end tests passing](docs/images/test-report.png)

```mermaid
flowchart LR
  PR[Pull request] --> gate["gate: lint, types, unit, API (required)"]
  PR --> q["quarantine (non-blocking)"]
  PR --> ai["ai-review (non-blocking)"]
  Night[Every night] --> full["full suite with E2E"] --> report[HTML report artifact]
```

## Run it in 2 minutes

Needs Node 24. No API keys or paid services.

```bash
npm install && npm test
```

```bash
npm run test:e2e
```

The second command downloads Chromium the first time. To look around the app, run `npm start`
and open <http://localhost:3000>.

## Test pyramid

| Layer                      | Tests | Why it exists                                                                                                               |
| -------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------- |
| Unit (Vitest)              | 61    | Every payroll rule, boundary and rounding case. Fast and precise. 50 cover payroll and seed data, 11 the AI review helpers. |
| API (Playwright `request`) | 16    | The contract: status codes, response shape, and rejecting bad input.                                                        |
| End-to-end (Playwright)    | 5     | The journeys a payroll admin cannot work without.                                                                           |

The rules are in one file: [`src/payroll/rules.ts`](src/payroll/rules.ts).

| Rule (fictional)      | Choice made here                                                    |
| --------------------- | ------------------------------------------------------------------- |
| Overtime              | 1.5x above 37 hours, counted week by week, also for part-time staff |
| Salaried hourly rate  | Salary x 12 / (contracted weekly hours x 52)                        |
| Part-time extra hours | Plain rate between contracted hours and 37                          |
| Pension and tax       | 4% pension first, then 38% tax above 6,000 a month                  |
| Holiday pay           | 12.5% of gross, set aside, not part of this month's net pay         |
| Mid-month start       | Monthly salary pro-rated by Monday to Friday; no public holidays    |
| Rounding              | Half up to 2 decimals, once, at the end                             |

Rounding only at the end means payslip lines can differ from net pay by 0.01. A test
[documents it](tests/unit/rounding.test.ts). In a real product I would raise this with the
payroll owner before release.

## How the AI workflow works

Agents draft; a person decides.

1. Story to **test cases**, reviewed before any code
   ([prompt](agents/prompts/write-tests.md)).
2. Cases to **tests**, run, then checked by breaking the rule on purpose.
3. **AI review** against the house rules ([prompt](agents/prompts/review-tests.md)).
4. **Human review** and merge.

- [House rules for agents and tests](agents/CLAUDE.md)
- [Test data prompt](agents/prompts/generate-test-data.md)
- **[Worked example: overtime](agents/examples/story-001/README.md)**, with three mistakes
  in an AI draft and how each was caught

## AI review in CI

On a pull request, the `ai-review` job sends the changed test files, the house rules, the
payroll rules and the review prompt to Claude, and posts the answer as a comment
([script](scripts/ai-review-tests.ts)).

- The key is my own. It is read only from the `ANTHROPIC_API_KEY` environment variable, which
  in GitHub Actions comes from the repository secret of the same name. It is not in the repo.
- The model is `claude-sonnet-5-5`. Change it with the repository variable `AI_MODEL`.
- Without a key the job says it was skipped and passes. Pull requests from forks do not run it.
- It never blocks a merge. Nothing else in the repo needs a key.
- Test files and the payroll rules are sent to Anthropic's API. In a real company, agree that first.

```bash
gh secret set ANTHROPIC_API_KEY --repo erodm09/ai-qa-playbook-payroll
```

- [Evaluation of the review](evals/ai-review/README.md) with planted faults: 6 of 6 caught, no false alarm on 1 clean file
- [A gap found in the review](docs/ai-review-gap.md)

## Do the tests catch bugs?

`npm run test:mutation` changes [`rules.ts`](src/payroll/rules.ts) in small ways and checks that a
unit test fails each time. In the last run, all 56 mutants were killed or timed out. The tool does
not change numbers, so the rates, limits and yearly-hours factors were also changed by hand, eight
changes in all, and each made a test fail. This covers the rules file only, not the API or page.

## CI

| Workflow                                       | When                  | What                                          | Blocks merge |
| ---------------------------------------------- | --------------------- | --------------------------------------------- | ------------ |
| [`pr.yml`](.github/workflows/pr.yml) `gate`    | Pull request          | Lint, type check, unit, API                   | Yes          |
| `pr.yml` `quarantine`, `ai-review`             | Pull request          | Quarantined tests, AI review                  | No           |
| [`nightly.yml`](.github/workflows/nightly.yml) | 02:23 UTC, or by hand | Full suite with E2E, HTML report kept 30 days | No           |

To make `gate` required: **Settings > Branches > Add branch protection rule**, branch `main`,
tick **Require status checks to pass before merging**, and pick `gate`. GitHub only lists a
check after it has run once.

Tests tagged `@quarantine` leave the gate and run on their own. See the
[quarantine policy](docs/flaky-test-quarantine.md). Nothing is quarantined today.

## Leadership docs

- [Writing a good test: guide for developers](docs/playwright-guide-for-developers.md)
- [Test cases and test data in refinement](docs/refinement-guide.md)
- [QA chapter: 90-day plan](docs/qa-chapter-90-day-plan.md)
- [Flaky test quarantine policy](docs/flaky-test-quarantine.md)

## What I'd do next

- Handle weeks that span two pay periods, and corrections to closed periods.
- Add contract tests if payslips are sent to other systems.
- Add accessibility checks to the end-to-end journeys.
- Extend mutation testing beyond the rules file.
- Add harder and more clean cases to the review evaluation before trusting the review more.
