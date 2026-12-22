# A Turn's Records Land Together

The records turns produce are committed together, after a landing, before a builder starts and when the day closes: the log entries, with the tickets, gos, assignments, moves, playtest notes and healing-log entries that came from them.

## Why

A commit per record buries the work in bookkeeping. One commit after a landing holds every record since the last, and the history shows the work.

## How To Apply

- The records take a scope of their own, such as `docs(records)`.
- No commit holds the request log alone. An entry stays open until the turn has another record or a change to commit, and lands with it.
- The day's close extends the activity log, so the log never needs a commit of its own then. A project without an activity log commits the log alone at the day's close.
- The Log Alone Check, a base script in the tools, holds the rule at the commit-msg hook, and passes a merge.
- A turn that writes only records ends with them open in the main checkout, staged by nothing, since every commit runs its checks and nothing reads the records before the next landing.
- A landing lands with the records open and leaves them untouched.
- The open records, with what follows from the landing, are committed in one commit right after it, before the main checks, so the checks run on a clean tree and record their passes.
- The open records are committed before a builder starts, so the builder's worktree holds its story's tickets.
- The open records are committed when the day closes on the director's word, before main is pushed, so no record stays open overnight.
- At any other moment the records stay open, and the next of those commits bundles them.
- A records commit is quick: its pre-commit hook runs only the hygiene specs that read the records, and the whole suite checks them at the next landing's main checks or the tag gate.
- The work itself keeps its own commits, grouped by review interest ([Commits](commits.md#size)).
- With `push` on `automatic`, a turn that committed to main ends with main pushed, once its records have landed: a plain `git push origin main`. A push runs no check, since the main checks gated every landing, and the full chain runs once, in the tag gate at a version's close. The Push Check, a base script in the tools, holds the rule.
- With `push` on `automatic`, a tag is pushed by name the moment it is added, `git push origin main <tag>`, since `--follow-tags` leaves a lightweight tag behind.
- In a tickets project the conductor commits the records. A builder or a healer hands its words to the conductor in its report.

## Related

- [Commits](commits.md)
- [Healing Log](../records/healing-log.md)
