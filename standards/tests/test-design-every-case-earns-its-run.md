# Test Design: Every Case Earns Its Run

How a suite keeps only the cases that each catch something, so every run pays for itself. The rest of test design is in [Test Design](test-design.md).

## Why

A case that catches nothing new still costs every run, and one pinned to the internals fails on a change that broke nothing.

## Every Case Earns Its Run

- Each case catches a failure no other case catches.
- A case is weighed against two imagined edits: one that breaks the behavior, which the case must fail on, and one that only reshapes the internals, which it must pass.
- A case another case already covers is merged into it or dropped.
- Outcomes that differ in result, state or message are distinct, and each keeps a case of its own ([Gestures In Tests](gestures-in-tests.md)).
- The costlier the run, such as an engine, a browser or a recording, the harder its cases are held to this.
- The cases a filing's Check proposes are held to it too.
- A check never runs another check's cases inside its own run ([Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md#check-once)).
- Each case runs once, and is shown steady by reasoning over its race sources, since repeated runs cost every branch and still miss a race that comes one run in fifty.
- Every spec line has one case and every case a line ([The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)).

## Related

- [Test Design](test-design.md)
- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)
- [Gestures In Tests](gestures-in-tests.md)
