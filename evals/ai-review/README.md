# Does the AI review find real problems?

Seven small test files in [`cases/`](cases): six with one planted fault each, and one with none,
to catch false alarms. [`cases.json`](cases.json) lists what each one hides. The files end in
`.txt` so the test runner and linter leave them alone.

```bash
ANTHROPIC_API_KEY=... npm run eval:ai-review
```

In GitHub, run the **Evaluate AI review** workflow and download the result.

## Results

Two runs with `claude-sonnet-5-5` gave the same outcomes: all 6 planted faults caught, and no
false alarm on the clean file. The reviews from the second run are in [`results.md`](results.md).
They were read by Claude Code, the assistant that also wrote the cases, and each catch named the
planted fault.

What the reading also showed:

- On the two end-to-end files the review added guesses, such as selectors that might match two
  elements. It is given neither the page object nor the seed data, so it cannot check them.
- Some reviews asked for extra tests that may already exist in other files, which it cannot see.

Limits: seven cases and one run each is a smoke test, not a measure of accuracy. A fault counts
as caught when the review matches a keyword, so read the full reviews before quoting a score.
