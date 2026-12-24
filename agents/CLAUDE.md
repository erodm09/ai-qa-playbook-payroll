# How AI agents are used in this repo

AI agents draft test cases, test code, test data and review comments. A person decides
what is merged. An AI review never counts as an approval.

The payroll rules are **made up**. They are not Danish, Swedish, Norwegian or any other
real payroll law. Never fill a gap from real law: ask, or write down the question.

## The workflow

1. Write the user story and its acceptance criteria.
2. Run [`prompts/write-tests.md`](prompts/write-tests.md). Review the **test cases** before
   asking for code. Wrong cases are cheap to fix at this stage.
3. Run the tests. Then break the rule on purpose and check that a test fails.
4. Run [`prompts/review-tests.md`](prompts/review-tests.md). CI also runs it on pull requests.
5. A person reviews and merges.

For edge-case data, use [`prompts/generate-test-data.md`](prompts/generate-test-data.md).
A worked example is in [`examples/story-001/`](examples/story-001/README.md).

## Commands

- `npm test`: unit and API tests
- `npm run test:e2e`: end-to-end tests
- `npm run lint && npm run typecheck`

## House rules for tests

**Naming**

- A test name states behaviour: "starts overtime after 37 hours", not "test overtime 2".
- Unit files are `*.test.ts`. Playwright files are `*.spec.ts`.

**Choosing the layer** (pick the lowest one that can catch the bug)

- Unit: a payroll rule, a calculation, a boundary, rounding.
- API: status codes, validation, response shape.
- E2E: a journey a user cannot do their job without. Do not check calculations here
  beyond the one figure that shows the journey worked.

**Waiting**

- No `waitForTimeout`, no sleeps, no `networkidle`. Use web-first assertions
  such as `await expect(locator).toHaveText(...)`. The linter enforces this.

**Data setup**

- Unit tests use the builders in `tests/unit/builders.ts`. Set only what the test is about.
- Never change seed data to make one test pass. Post your own input to the preview endpoint.
- Tests do not depend on each other or on their order.
- No real names, salaries or ID numbers.

**Expected values**

- Work them out from the rules, not by running the code and copying the output.
- If the sum is not obvious, show it in a short comment.

## What a reviewer must check

- [ ] Would the test fail if the rule were wrong? Try it.
- [ ] Is each expected value correct when worked out by hand?
- [ ] Are both sides of every boundary covered, and the boundary itself?
- [ ] Is it in the lowest layer that can catch the bug?
- [ ] Does it repeat a test that already exists?
- [ ] Are assertions exact (`toBe`, `toHaveText`), not "greater than" or "visible" alone?
- [ ] Did the author invent a rule that nobody asked for?
