# Code Review Compounds Into Patterns And Sweeps

A code-review finding is rarely a one-off. When something surfaces in review, check whether it is a pattern - it usually is - and turn the single catch into a durable defense across the codebase.

## Why

A pattern captured once protects the whole codebase and every later session.

## How To Apply

- A finding from a reviewer, a model or a checker is a claim until a run or the code repeats it.
- A finding the code does not repeat is dismissed with its disproof, such as the run or the line that shows it wrong.
- A finding that touches security or the user's data goes to the director, whatever its proof.
- On any finding, look for sibling instances before treating it as isolated.
- When a finding is a pattern:
  - The pattern goes to healing, the way `healing` says: a review check so future reviews catch it ([Pre-Empt Recurring Code-Review Nits](../code/pre-empt-recurring-code-review-nits.md)), or a standard on how to do it properly ([Always Make No Mistakes](always-make-no-mistakes.md)). When unsure of the correct approach, the director is asked before it is codified.
  - File a sweep for the existing instances as debt, enumerated per [Sweeps Enumerate Into Tech-Debt First](sweeps-enumerate-into-tech-debt-first.md), and run it as a structural rewrite.
- Run code-review sweeps on occasion, not only when asked, to keep the codebase healthy.
- When an issue recurs that already has a rule, the rule was too weak: strengthen it ([Always Make No Mistakes](always-make-no-mistakes.md)).
- The landing of a verified fix to a big issue is the moment its healing starts, so the next builder meets the lesson.
- A point the director makes in a review round of any work compounds the same way, and a rework's Done part names what it learned.

## Related

- [Regular Layered Gap Analysis](regular-layered-gap-analysis.md)
- [Note Issues](note-issues.md)
