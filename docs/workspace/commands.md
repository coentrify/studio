# Commands

What the command line takes. Each call runs from the root of the project whose work is judged.

- Showing Work - post, drop, remove and clean
- Hearing Back - comments and looks
- The Page - serve and export
- Online - the same calls on the mailbox

## Showing Work

- `studio post --title <text> --rung <still|sound|look-around|interaction|walkthrough> --media <file>... [--say <line>]... [--tag <kind>]... [--doubt <text>]... [--thing <name>]` adds a post. Several `--media` make a choice between versions, and an earlier post with the same `--thing` gives way to the new take.
- `studio drop --thing <name>` takes a thing off the page, and keeps its media.
- `studio remove --thing <name>` takes a thing off the page and deletes the media of every take for good. `--post <number>` names a post without a thing.
- `studio clean --days <number>` removes every thing judged done at least that many days ago.

## Hearing Back

- `studio comments` prints the comments and verdicts no call has printed before, and with `--all` every one.
- `studio comments --wait <minutes>` waits for the next comment, and ends with it or at its time. An agent that runs it in the background is woken by it.
- `studio looks` prints what was on screen when, to lay beside the record of a call.

## The Page

- `studio serve [--port <port>]` serves the page with every project on this machine, on port 4747 without one.
- `studio export <folder>` writes the page, this project's takes and their media as files, for a place that hosts pages.
- The list of projects stands in `.coentrify-studio/` in the home folder, or in the folder `STUDIO_HOME` names.

## Online

- With the mailbox's address in `STUDIO_MAILBOX`, the calls under Showing Work and Hearing Back go there ([The Mailbox](mailbox.md)).
- `studio serve` and `studio export` always work on this machine.
