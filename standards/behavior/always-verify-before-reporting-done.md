# Always Verify Before Reporting Done

The verification step always applies. The mechanism varies by what was changed.

## Why

Done means it works, and only the matching check shows that.

## How To Apply

- Pick the verification surface that matches the change: browser preview for UI, e2e run for spec edits, type check for type changes, unit run for logic, lint for style-rule fixes, build for tooling.
- Run the check before declaring done. "I read the diff" never substitutes for "I ran the check" when a check exists.
- A check written for a task is trusted only once it has failed on a fault planted in a scratch copy, such as the code before the fix or a prop moved into the body, since a check that has only passed may test nothing.
- The report names the planted fault and the failure it gave.
- If no automated check exists for the change, name what is being skipped and why, so the director can decide whether to verify manually.
- Never frame the absence of a browser preview as a reason to skip verification.
- Each claim in a report says how it is known, in one word:
  - checked: a test or a check ran and passed
  - seen: a capture or a run was looked at
  - known: a page or a standard says it
  - argued: reasoned alone, with nothing run or looked at
  - inconclusive: a run that settled nothing, which is never a pass
- A proof run in a stand-in, such as the development build for a packaged app, names each step the real target takes that the stand-in skips, and those steps stay unverified.
- A count, a time or a size in a ticket or a report is read off a run in the same turn. A measure nobody ran is written as a question for the build to measure.
- A claim argued alone is named so, never folded into a line such as "the rest holds up".

## Related

- [Review Changes Before Reporting Done](review-changes-before-reporting-done.md)
