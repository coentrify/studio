# A Quiet Tree While A Suite Runs

Make no source edits while a browser suite runs against a watching dev server.

## Why

Tests should run in a stable environment.

## How To Apply

- A suite runs by default against a prebuilt development build served statically, which no edit reaches, so the work goes on while it runs. The rules on this page hold for a run against a watching dev server.
- While a suite runs against a watching dev server, work on what the server does not watch: docs, standards, the plan, reading code.
- Start the next code edit after the result is in.
- A run that overlapped with edits is invalid: rerun it before reading anything into it.
- With a conductor, a suite may run on a copy of the tree while the real one is edited. The copy is cleaned up after.

## Related

- [Always Verify Before Reporting Done](always-verify-before-reporting-done.md)
- [Gate Commits On Exit Codes](../commits/gate-commits-on-exit-codes.md)
