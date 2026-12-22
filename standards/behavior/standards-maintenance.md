# Standards Maintenance

Sweep the standards periodically to keep them tight and lean.

## Why

Standards rot if left alone.

## Recurring Sweep

A sweep analyzes the standards, documents what it finds, and files it as work to pick up, in a batch or as tickets ([Sweeps Enumerate Into Tech-Debt First](sweeps-enumerate-into-tech-debt-first.md)). A sweep looks for:

- Bloat - sections that yap when one sentence would do.
- Stale rules - standards that contradict current practice or reference removed concepts. Update or delete.
- Duplication - two standards saying the same thing. Pick the most correct home, defer from the other standard.
- Drift - the line in the overview no longer matches the standard's gist. Rewrite the line.
- Format violations - em dashes, numbered lists, non-Title-Case headers, hard-wrapped lines.
- Dead cross-links - links to files that have been renamed or deleted.

## Format

- A header is in Title Case, every word capitalized, apart from code and a name that is lowercase by nature, such as `npm`.
- A paragraph or a list item is one line.
- No semicolon in prose: two thoughts are two sentences, or two bullets.
- No filler word, such as `genuinely` or `truly`, and no British spelling.
- A standard opens with its rule, its Why is its first section, and it ends with Related.

## Budget

Soft caps: a standard at its cap is split before anything is added to it, into a part page with its own subject. Wording is never cut to make room, since a cut that reads as tightening often removes an instruction.

- The count is the body: the Related list stays out of it.
- A standard: about 600 words.
- A template: about 1,200 words.
- A hub, such as a workflow: about 3,000 words.
- A page where a split makes no sense is kept long: its module's `budget-exceptions.json` lists it with `long: true` and the reason, so its length is a choice.
- A trim is a change in content: it is shown to the director old beside new, and lands on the director's go.

## Adding A Standard

A rule with a home is added there, and a new standard follows the template and gets its line in its module's overview ([Standards Maintenance: Adding A Standard](standards-maintenance-adding-a-standard.md)).

## When To Sweep

- A standard that feels wrong, or does not apply, is noted and goes through healing ([Always Make No Mistakes](always-make-no-mistakes.md)). The task at hand goes on.
- After a standard changes, by healing or by an update, a sweep of what it touches follows.
- When the standards feel heavy.

## How To Apply

- Apply format fixes freely.
- A rule change goes the way `healing` says, and the report names it ([Always Make No Mistakes](always-make-no-mistakes.md)).
- A standard from coentrify that a project changes turns `customized` in `coentrify.json`, with the reason in `standards/decisions.md`.
- A contributor files a changed or added standard with coentrify, if relevant ([File A Change With Coentrify](file-a-change-with-coentrify.md)).

## Related

- [Note Issues](note-issues.md)
- [File A Change With Coentrify](file-a-change-with-coentrify.md)
- [File Names](../docs/file-names.md)
