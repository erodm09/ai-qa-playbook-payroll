# QA chapter: first 90 days

A starting plan. I expect to change it once I have listened.

## Days 1-30: listen and map

- Talk to developers, product, support and payroll experts. Ask what hurts and what nearly went wrong.
- Map how a change reaches production, what is tested where, and who decides it is good enough.
- List the payroll risks: period close, retroactive changes, tax and pension tables, rounding, integrations.
- Start recording the four measures below, without targets.

**Result:** a one-page risk and coverage map, agreed with the Head of Development.

## Days 31-60: quick wins and AI-assisted testing standards

- Fix or remove the worst flaky tests. Make the PR checks fast and trusted.
- Agree the house rules for tests with developers, not for them.
- Agree what may be sent to an AI tool. No real employee or customer data.
- Try the write, run, break, review workflow with one or two volunteer teams.

**Result:** written standards, and one team's honest view of whether AI assistance helped.

## Days 61-90: scale and measure

- Roll out what worked to more teams. Drop what did not.
- Set targets from the baseline. Review the measures with teams every two weeks.
- Give each team an owner for its tests. QA coaches; it is not the only tester.

**Result:** targets for the next quarter and a short report on what changed.

## Measures

| Measure                     | How it is counted                                              | Watch out for               |
| --------------------------- | -------------------------------------------------------------- | --------------------------- |
| Nightly pass rate           | Green nightly runs / all nightly runs, per week                | Deleting tests to go green  |
| Flaky test rate             | Tests that passed only on retry, plus quarantined, / all tests | Retries hiding the problem  |
| Time from failure to fix    | First red run to next green run on `main`                      | Disabling instead of fixing |
| AI-assisted tests, reviewed | Share of new tests labelled AI-assisted that a person reviewed | Treating volume as quality  |

These are for finding problems, not for ranking people or teams.
