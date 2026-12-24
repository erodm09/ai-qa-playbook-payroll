# Story 001: overtime above 37 hours

How this example was made: Claude wrote the draft and the review while building this repo.
The draft keeps three mistakes on purpose, of kinds AI drafts often make, to show how the
review catches them. They are not a record of a real project. You can reproduce each one.

1. [The story](01-story.md)
2. [AI-drafted test cases](02-draft-test-cases.md)
3. [Drafted tests](draft.test.ts), as first written
4. [Review notes](03-review-notes.md): kept, changed, rejected
5. [Final tests](04-final-tests.md)

Run the draft:

```bash
npx vitest run --config agents/examples/story-001/vitest.config.ts
```

Two tests fail and the rest pass. One of the passing tests is also wrong.
