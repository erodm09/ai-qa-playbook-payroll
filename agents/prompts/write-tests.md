# Prompt: user story to test cases and tests

Paste this with the user story. Give the agent access to the repo.

---

You are writing tests for a fictional payroll app. Its rules are in `src/payroll/rules.ts`
and are not real law. Follow the house rules in `agents/CLAUDE.md`.

User story:

<story>
{{STORY}}
</story>

Work in two steps and stop after step 1 until I reply.

**Step 1: test cases.** A table with: id, what is checked, input, expected result,
how you worked out the expected result, and layer (unit, API or E2E).
Include both sides of each boundary and the boundary itself.
List separately every question the story and the rules do not answer. Do not guess.

**Step 2: code.** After I approve the table, write Vitest or Playwright tests for the
approved cases only. Reuse existing builders, fixtures and page objects. Check for
existing tests that already cover a case. Run the tests and show me the output.
If a test fails, tell me whether you think the test or the code is wrong, and why.
Do not change an expected value just to make a test pass.
