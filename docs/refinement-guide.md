# Test cases and test data in refinement

A proposal for how a squad agrees what to test before coding starts. I have not tried it with a
team here.

## Who and how long

A developer, a tester and whoever owns the rule. About 15 minutes per story that changes a
calculation or a user journey.

## Before the session

Run step 1 of the [test case prompt](../agents/prompts/write-tests.md) on the story. It gives a
draft table and a list of open questions. The draft is something to argue with, not an answer.

## In the session

1. Answer the open questions, or name who will and by when.
2. Agree one example per rule, with the expected figure worked out by hand.
3. Cover both sides of each boundary and the boundary itself.
4. Agree the test data: made-up values only, and only what the case needs.
5. Pick the lowest layer that can catch each bug.
6. Strike out cases nobody can justify.

## Example: overtime above 37 hours

Hourly rate 200, overtime paid at 1.5x. These rules are made up.

| Case                   | Test data           | Expected overtime pay      | Layer |
| ---------------------- | ------------------- | -------------------------- | ----- |
| Just under the limit   | one week, 36.99 h   | 0                          | Unit  |
| On the limit           | one week, 37 h      | 0                          | Unit  |
| Just over the limit    | one week, 37.01 h   | 0.01 x 300 = 3             | Unit  |
| Short week, long week  | weeks of 42 h, 32 h | 5 x 300 = 1,500            | Unit  |
| Admin can see overtime | seeded employee     | shown as a line of its own | E2E   |

## Ready to build when

- Every acceptance criterion has at least one case.
- Every open question is answered, or the story says what is left out.
- A person has read the cases. An AI draft alone does not count.

## Is it working?

Count bugs that trace back to an unanswered question, and ask the squad after a month whether the
session is worth its time. Drop or shorten it if not.

The longer worked example is [story 001](../agents/examples/story-001/README.md).
