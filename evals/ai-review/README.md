# Does the AI review find real problems?

Seven small test files in [`cases/`](cases): six with one planted fault each, and one with none,
to catch false alarms. [`cases.json`](cases.json) lists what each one hides. The files end in
`.txt` so the test runner and linter leave them alone.

```bash
ANTHROPIC_API_KEY=... npm run eval:ai-review
```

In GitHub, run the **Evaluate AI review** workflow and download the result.

**Status: not run yet, so there are no results.**

Limits: seven cases and one run each is a smoke test, not a measure of accuracy. A fault counts
as caught when the review matches a keyword, so read the full reviews before quoting a score.
