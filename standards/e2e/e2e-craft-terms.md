# E2E Craft Terms

The established terms of the crafts the e2e standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Browser Automation](#browser-automation) - driving and reading the page
- [Mocking](#mocking) - the backend states a case runs against
- [Spec Organization](#spec-organization) - how cases are grouped and named
- [Timing](#timing) - clocks, frames and waits that keep a case steady

## Browser Automation

- actionability checks - the checks a runner makes before acting, such as visible, stable and enabled
- bounding box - an element's position and size on the page, used to aim real pointer input
- browser context - an isolated browser session with its own storage, clock and pages
- locator - a lazy query for an element, resolved again at every action
- strict mode - a locator fails when it matches more than one element
- substring match - a text locator that matches any text containing it, open to collisions
- synthetic event - an event dispatched from script, which skips the priority real input gets
- trusted event - an event from real pointer or keyboard input

## Mocking

- network interception - answering the page's requests in the test runner in place of the backend
- service virtualization - a simulated backend that answers like the real one for development and tests
- test fixture - shared setup injected into each case, such as a page with a scenario loaded

## Spec Organization

- edge case - a variant of a use case at a limit, an error or a cancel
- happy path - the use case as intended, with no error or edge
- tag - a label on a case, such as `@use-case`, used to filter a run
- use case - a goal a user reaches through the product, the unit a case is named for
- user journey test - a case that walks a route a real user can take

## Timing

- animation frame - one paint of the page, the tick a `requestAnimationFrame` loop runs on
- auto-waiting - an assertion that retries until its condition holds or a timeout ends
- clock mocking - the runner holding and stepping the page's time
- event-driven wait - waiting on a state the page shows, never on a set time
- fixed wait - a sleep for a set time, a source of flaky tests
- flaky test - a case that passes and fails on the same code
- race condition - an outcome that depends on which of two events happens first

## Related

- [Craft Terms](../docs/craft-terms.md)
