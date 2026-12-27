# A gap in the AI review: it could not see the rules

Found with AI help (Claude Code) while building the [review evaluation](../evals/ai-review/).

**The gap.** The review prompt asked the model to report expected values that do not follow
from the rules. The CI script sent it the house rules and the changed test files, but not the
payroll rules. The house rules contain no rates or limits, so the model could only guess what a
payslip should be from test names and comments.

**Why it was easy to miss.** The job passes whether or not it posts a useful review, and a
review that says "No problems found" looks the same as a review that could not check.

**The fix.** The request now includes `src/payroll/rules.ts`, a unit test checks that it does,
and the prompt tells the model to work values out from it.

**After the fix.** In two evaluation runs the review caught the planted wrong expected value and
worked out the right one. The review was not measured before the fix.

**The lesson.** Before trusting a check, give it something it must fail.
