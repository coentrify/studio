# Test Design: Run What A Change Reaches

How a change runs only the checks it reaches, each case once, with a full run on a schedule under the picking. The rest of test design is in [Test Design](test-design.md).

## Why

Builders working at once wait on slow checks that start the whole product, such as an engine, a browser or a device. A builder who runs every check that might touch a change, a long check that runs a shorter one's cases again, and a rebase that reruns what main's new change never touched each spend that wait for nothing.

## Parts

- The Pyramid - each fact at the lowest level that can check it
- Check Once - no check runs another check's cases
- The Pick - the checks a change's files reach
- A Rebase - a pass carried where main's change reaches nothing
- The Full Run - every check on main, on a schedule

## The Pyramid

- The checks stand in unit, integration and whole-product levels ([Test Design: The Browser Suite](test-design-the-browser-suite.md#the-pyramid)).
- A fact is checked at the lowest level that can check it, and a fact a lower check can hold moves down ([The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)).

## Check Once

- A check never runs another check's cases inside its own run, such as a whole-product check that calls the unit suite first.
- A copy is removed, and its removal names the check that still holds its fact.

## The Pick

- A script picks the checks a change reaches from its files, by the reference graph of each check's start files, such as a runner's import graph.
- A file no check's graph reaches runs the checks nearest it, such as those of its folder.
- A change to a file everything rests on, such as the app's shell or the runner's config, runs the whole-product checks.
- A builder runs the pick, the same list a landing runs, never every check that might touch the change.
- A registry test fails on a check the pick cannot name, so no check falls outside the picking.
- The pick judges what changed inside a file before it follows the file's references ([Test Design: Picking Inside A File](test-design-picking-inside-a-file.md)).

## A Rebase

- A pass recorded on one tree holds on another when the difference between the two trees picks no run of that check.
- A rebase then reruns only what main's new change reaches, and a change on main that touched none of a branch's checks costs it nothing.
- A branch whose change meets main's at no file and no slow check needs no rebase at all, and lands as it is.

## The Full Run

- Every check runs on main's last commit on a schedule of its own, the net under the picking.
- A check that fails there is filed as a bug at once, once, and never a second time while the first stays open.

## Related

- [Test Design](test-design.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Parallel Agents](../tooling/parallel-agents.md)
