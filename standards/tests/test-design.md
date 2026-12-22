# Test Design

Tests are organized along the App-Shield layers. Each layer has its own test profile and tests only what that layer is responsible for. Lower-layer behavior is assumed to work because it has its own tests there.

## Why

A failing test points at the layer that broke, and every run pays for what it catches.

## Test Profile Per Layer

- ui - presentational components, design tokens. Unit + integration + styleguide.
- app - app shells, routing, feature wiring. Unit + e2e.
- data - API clients, mappers, caches. Scenario tests, one per request and response variant against the client.
- core - generic services, guards, interceptors, stores and utilities. Unit only.
- config - types and tokens, with no logic of their own. Scenario tests vary the configuration to catch drift.

## Honor Each Test Type's Implied Principles

Unit, integration, e2e, scenario and styleguide tests each carry implied principles for what they cover and what they leave alone. Stick to the implied principles instead of bending a type to plug a coverage gap. An awkward fit signals that the design needs adjusting.

## Tests Must Be Independent

No test depends on state, fixtures or side effects left behind by another. Each test owns its setup and cleanup, so ordering, parallelism and partial reruns all produce the same result.

## Every Case Earns Its Run

Each case catches a failure no other case catches, runs once and checks a spec line ([Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)).

## The Browser Suite

The pyramid of a project's suites and the browser suite's time budget are in [Test Design: The Browser Suite](test-design-the-browser-suite.md).

## One Mock Layer Per Test Type

Each test type mocks the backend at exactly one layer, never at two for the same flow. Doubling up multiplies setup, hides which mock is answering and makes the test brittle to either layer changing.

## Execution Strategy

- A change runs the checks it reaches, each case once, and every check runs on main on a schedule ([Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)).
- Reports upload as build artifacts every run.
- Expensive diagnostics (traces, videos, screenshots) upload only on failure.

## How To Apply

- When adding a test, pick the profile from its layer.
- A check that needs no browser is a unit test, never an e2e case.
- A test in an engine's scene tree finds its nodes by a tag of their own, such as a group or a meta value, never by name, since an engine renames a second node of one name and a search by name misses it.
- When behavior spans layers, test it once, at the lowest level that runs those layers together ([The Pyramid](test-design-the-browser-suite.md#the-pyramid)).
- Set coverage thresholds only after the test design has stabilized. Start with critical-path coverage and tighten over time.

## Related

- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)
- [Test Design: The Browser Suite](test-design-the-browser-suite.md)
- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)
- [Lightweight Test Reporting Only](../tooling/lightweight-test-reporting-only.md)
