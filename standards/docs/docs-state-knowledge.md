# Docs State Knowledge

A knowledge page (feature docs, specs, design pages, asset pages, laws, architecture, overview) stands on its own and states what is true, the way an encyclopedia does: no attribution markers, no dates of decisions, no quoted sentences of the director's, no account of how a decision came about or what it replaced.

The provenance lives in the request log, where every message is written first, and in the process records that point back to it: user tests, changelogs, activity, the plan, the refine list, and any other record the project keeps. Those may name who said what and when. The work that makes the product lives in the development docs and the workspace docs. The standards, wherever a project keeps them, are no knowledge pages.

## Why

A knowledge page reads as what is true now. The log holds who said what and when.

## How To Apply

- Writing or editing a knowledge page: state the fact in plain present tense. Leave the attribution, the date and the quote in the log.
- The director's say over the docs still holds ([Docs Hold Only What The Director Decided](../behavior/docs-hold-only-what-the-director-decided.md)): only what the director said or approved goes in. The check is the log, never a marker on the line.
- A knowledge page names no ticket and no entry of the ideas dump. The ticket links the page it changed.
- A part not built yet keeps the link to its ticket ([Feature Template](feature-template.md)).
- Organize a page by topic, broad to specific, the way an encyclopedia article is. Never a running list in the order things were decided.
- Briefs tell agents the same. A brief never asks an agent to mark what it quotes.
- A project's hygiene suite can enforce the rule: no attribution markers and no dated attribution outside the log and the process records. The suite also fails a link to the ideas dump on a knowledge page, and a link to a ticket apart from a line marked `(Not Yet Implemented)`.

## The Product Alone

- A knowledge page names no phase, no build, no demo, no prototype, no playtest and no ticket's work.
- A fact that holds for one build alone, such as how far a demo reaches, stands on that build's page in the development docs or the workspace docs.
- No line points back at the spec or the blueprint the page answers. The page answers the spec by its shape.
- A link to the blueprint stays where a reader needs it, such as for a rule the page takes from it.
- The link of a part not built yet to its ticket is the one trace of the work on the page.
- The Writing Check, a base script in the tools, refuses an added line on a knowledge page that names a demo, a prototype, a greybox or one of the project's phases by its name. A build, a playtest and a ticket stay a judgment, since each word also names things a product may hold, such as a support ticket.

## Decisions Alone

- A knowledge page holds decisions alone.
- An idea of the director's that reaches a page stands as the current decision, open to change like any other.
- An idea not decided waits in the ideas dump, or in a ticket's Question.
- A point not decided yet reads open.
- The Writing Check refuses an added line on a knowledge page that says "not decided" or "undecided".

## Related

- [Documentation Philosophy](documentation-philosophy.md)
