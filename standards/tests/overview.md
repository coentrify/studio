# Overview

The Tests standards: test design.

- [A Bug's Test Reproduces With Real Input](a-bugs-test-reproduces-with-real-input.md) - a bug's test uses real input and is seen failing first
- [Bracket State Changes With Contrast Assertions](bracket-state-changes-with-contrast-assertions.md) - assert both states before and after a change
- [Gestures In Tests](gestures-in-tests.md) - one dispatcher test for both gestures, device-appropriate defaults
- [Implementation-Agnostic Assertions](implementation-agnostic-assertions.md) - assert what the user perceives
- [Implementation-Agnostic Locators](implementation-agnostic-locators.md) - locate by role, label and text
- [Realistic Test Data Variance](realistic-test-data-variance.md) - seeds vary every dimension a feature acts on
- [Seed Surfaces Every State On Page 1](seed-surfaces-every-state-on-page-1.md) - the seed's first page shows every state a test names
- [Test Design](test-design.md) - a test profile per app-shield layer, independent tests, every case catching what no other does, one mock layer
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md) - each case catches what no other does, passes a change to the internals and fails a change to the behavior, runs once and checks a line
- [Test Design: Picking Inside A File](test-design-picking-inside-a-file.md) - a change no check reads picks nothing: a comment, a blank line, or a settings key no check reads
- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md) - a change runs the checks its files reach, each case once, a pass carried across a rebase, and every check on main on a schedule
- [Test Design: The Browser Suite](test-design-the-browser-suite.md) - most checks in unit tests, the browser suite for what needs the running product, reached by seeded state, within its own time budget
- [Tests Craft Terms](tests-craft-terms.md) - the established terms of the crafts the Tests standards cover, such as assertions and locators, simulated playtesting, test data
- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md) - every spec line has one case at the lowest level, every case a line, and a check that cannot fail is removed
