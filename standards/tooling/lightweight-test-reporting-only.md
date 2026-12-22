# Lightweight Test Reporting Only

Test reporting should show whether the suite is green right now, nothing more. Skip tools that add severity matrices, epic/feature grouping, history graphs, or flaky-test detection.

## Why

What matters is a fast, reliable signal: did the suite pass, did it fail, and where.

## How To Apply

- Pick the reporter that maximizes speed, consistent output, and reliable signal - usually the test runner's own.
- Add small custom reporters only when they answer a concrete question, like click count per flow.
- A suite an agent runs prints through its runner's quietest reporter that still prints as each case ends, such as `dot`, so a pass costs a line and a quiet run's idle watch still sees it move.
- A passing check prints one line, and a failing one its failures alone, the full output in a log.

## Related

- [Defer Tooling Until The Cost Shows Up](defer-tooling-until-the-cost-shows-up.md)
