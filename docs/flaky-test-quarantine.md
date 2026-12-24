# Flaky test quarantine

A flaky test both passes and fails on the same code. It teaches people to ignore red builds,
so it leaves the PR gate quickly and comes back fixed, or not at all.

## When to quarantine

- It failed and then passed on the same commit (Playwright reports it as "flaky"), and
- it cannot be fixed the same working day.

Do not quarantine a test that fails every time. That is a bug or a wrong test.

## How

Open an issue with the failing run attached and a named owner. Then tag the test:

```ts
// Playwright
test('...', { tag: '@quarantine', annotation: { type: 'issue', description: '<url>' } }, ...);

// Vitest (link the issue in a comment)
test('...', { tags: ['quarantine'] }, ...);
```

Quarantined tests are left out of the PR gate and the nightly regression. A separate,
non-blocking job runs them so we can see how they behave.

## Limits

- **Time:** 10 working days. After that, fix it, move it to a lower layer, or delete it.
- **Number:** at most 3 at once. To add a fourth, clear one first.

## Who fixes it

The team that owns the feature, with one named person on the issue. QA helps find the cause.
The QA lead reviews the list every week.

## Coming back

Remove the tag once the cause is understood and fixed, and the test has passed
20 times in a row (`npx playwright test <file> --repeat-each=20`). "I reran it" is not a fix.
