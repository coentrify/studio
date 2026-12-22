# Commits

A commit message names the change at a glance, with a ticket's id where there is one and no attribution. A commit holds one unit a reviewer wants to see.

## Why

The history reads and searches by what each commit holds.

## Message

Name what changed, specifically, so the subject tells the change at a glance without opening the diff.

- Every commit uses Conventional Commits: `type(scope): description`, its types `feat`, `fix`, `chore`, `docs`, `refactor`, `revert`.
- In the tickets workflow, a commit made for a ticket takes the ticket's id as its scope: `feat(FEAT-123): the upload retries after a dropped connection`.
- Every other scope is freeform, such as an area or a kind of change: `feat(upload)`, `chore(deps)`, `docs(records)`.
- The description starts with a lowercase letter. A project's commitlint enforces the form.
- A commit needs no body most of the time. Where a reviewer needs the why, a body adds a paragraph per `-m`, each one line of any length.
- A project's commitlint turns off `body-max-line-length`, so a paragraph is never wrapped by hand.

## Ticket Scope

In a project on the tickets workflow:

- Every commit made for a ticket carries its id: its code, its tests, the wiki's tooling, its Done part and its archive move.
- A landing is one commit on main, its branch squashed, scoped to the id of what the builder built, a ticket's or a story's: `feat(STORY-1): users sign up and sign in`. A story's rework lands as one more, and a heal lands under its own id ([Parallel Agents](../tooling/parallel-agents.md#landing)).
- A ticket built in a story is found by its story's id, which its `story` field names: `git log --grep STORY-1`.
- The commit message hook refuses a commit of code or tests without a ticket's or a story's id as its scope, the Ticket Id Check, a base script in the tools.
- The main session's commits that serve no single ticket, such as a Request Log entry, take a freeform scope.
- A ticket's commits are found by its id, `git log --grep FEAT-123`, never listed in the ticket.

## No Attribution

Commit messages contain only the message itself. No `Co-Authored-By` trailers, no "Generated with Claude Code", no AI attribution of any kind. The rule holds for PR descriptions too. Where the agent adds attribution by itself, its setting switches it off, such as `"attribution": { "commit": "", "pr": "" }` in Claude Code's `.claude/settings.json`.

A cloud session's harness can ask for attribution lines on its own, apart from that setting. The project's rule wins over the harness. A commit-msg hook holds the rule where the setting does not reach: it refuses a line that opens with attribution, the Attribution Check, a base script in the tools.

## Size

Make smaller commits, grouped by review interest. Mechanical changes can batch. Complex changes get their own commit so a reviewer can find and verify them.

For migrations or refactors, batch the mechanical updates, then split out each complex case. Ask: "what would a reviewer want to look at separately?"

A branch only ever holds commits ready to land. A commit is never amended once pushed, and a fix goes in as a new commit. An unpushed wrong commit is redone ([Verify Staging Before Committing](verify-staging-before-committing.md)).

## Related

- [Verify Staging Before Committing](verify-staging-before-committing.md)
- [A Name Describes Its Unit](../behavior/a-name-describes-its-unit.md)
