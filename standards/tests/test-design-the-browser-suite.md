# Test Design: The Browser Suite

Where a check stands in a project's suites, and how fast the browser suite runs. The rest of test design is in [Test Design](test-design.md).

## Why

A browser case costs the most to run, so a suite that leans on it grows slow, and its time shows only when a version is tagged.

## The Pyramid

- A suite is as fast as what it must check allows, and checks only what needs checking.
- Most checks stand in unit tests, the look in story tests, and the browser suite checks only what needs the running product, such as input, a flow between stages, timing or sound.
- A browser case reaches its moment by seeded state, and walks there only where the walk is what it checks.
- A filing's Check that proposes a browser case names what in it needs the running product.

## The Time Budget

- The whole browser suite runs within a time budget the project's testing doc names per machine, with the worker count it was timed at. A suite past it is cut back, and the budget comes down with each cut, never up.

## Related

- [Test Design](test-design.md)
