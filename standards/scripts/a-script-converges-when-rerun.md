# A Script Converges When Rerun

A script that changes state, such as a setup, a migration or a cleanup, reads the state as it is and applies only the difference, so a second run, or a run after a crash, ends in the same place.

## Why

A script run twice, or rerun after it stopped halfway, is the common case, and one that assumes a clean start breaks on it.

## How To Apply

- The script reads the current state before each change, and skips a change that already holds.
- What a stopped run leaves behind, such as a lock, a temporary file or a half-written record, is marked so a later run can tell it is stale and clear it.
- A step that cannot be made safe to repeat checks for its own earlier run and refuses, naming what it found.
- The check runs the script twice in a row, and fails on any difference after the second run.

## Related

- [A Script Ends As Its Event Loop Drains](a-script-ends-as-its-event-loop-drains.md)
- [Thin Wrappers In CI And Hooks](thin-wrappers-in-ci-and-hooks.md)
