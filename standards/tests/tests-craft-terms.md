# Tests Craft Terms

The established terms of the crafts the tests standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Assertions And Locators](#assertions-and-locators) - how a case finds and checks what the user sees
- [Simulated Playtesting](#simulated-playtesting) - a modeled newcomer walking a design
- [Test Data](#test-data) - the seeds and fixtures a case runs on
- [Test Design](#test-design) - which cases exist and at what level
- [Test Selection](#test-selection) - which checks a change runs

## Assertions And Locators

- accessible name - the label assistive technology reads for an element, the first choice to locate by
- ARIA role - the semantic kind of an element, such as button or dialog, a stable thing to locate by
- auto-waiting - an assertion that retries until its condition holds or a timeout ends
- black-box testing - checking behavior through its inputs and outputs, blind to the internals
- brittle selector - a locator tied to markup or classes that breaks on a harmless refactor
- page object - one helper per screen or gesture that hides how elements are found
- strict mode - a locator fails when it matches more than one element
- synthetic event - an event dispatched from script, which skips what real input fires
- test helper - a function that wraps a repeated gesture or lookup for every spec
- trusted event - an event from real input, such as a real mouse click or key press
- web-first assertion - an assertion on what the page shows that waits for it, such as `toBeVisible`

## Simulated Playtesting

- agent-based simulation - a modeled actor stepping through a world, its behavior read for findings
- automaticity - a learned move run as habit with no deliberate choice
- cognitive walkthrough - a step-by-step walk of a design as a first-time user, asking what the user knows and expects
- drama manager - a component that picks story outcomes to keep the experience engaging over time
- forgetting curve - memory strength fading with time since its last use
- habituation - a repeated stimulus losing its pull, the source of boredom
- learned helplessness - giving up after tries that change nothing
- persona - a described kind of user whose tastes steer the walk
- playtest - a session where a player plays the design so its gaps surface
- record and replay - a recorded path run again in code as a regression test
- retrieval cue - a word or context that brings a stored fact back to mind
- think-aloud protocol - a tester voicing each question and expectation while acting
- working memory - the few items held in mind at once, past which items are forgotten

## Test Data

- boundary value analysis - picking values at and around the edges of each range
- equivalence partitioning - grouping inputs that behave alike and testing one of each group
- fixture - the fixed state a case starts from, set up and torn down by the case
- negative case - a record or input that must not match, so a no-op filter shows
- seed data - the dataset loaded into the product before a case runs
- test data builder - a factory that makes valid records with every varied dimension spread on purpose
- test data variance - data spread across every dimension a feature filters, sorts or branches on

## Test Design

- code coverage - the share of code a suite executes
- contract test - a check that a mock and the real system still agree on their interface
- end-to-end test - a case that drives the running product through its real interface
- flaky test - a case that passes and fails on the same code, usually from a race or a timing wait
- happy path - the use case as intended, with no error or edge
- humanized input - a scripted player's input with person-like delays, drawn from a seed
- input fuzzing - sending input at odd moments, early, late or twice, to find states no scripted path reaches
- integration test - a case that checks several units working together
- mock - a test double that stands in for a dependency and answers scripted calls
- mutation testing - planting a fault in the code to show a case fails on it
- red-green - a case seen failing on the faulty code before it passes on the fix
- regression test - a case that guards a fixed bug from coming back
- requirements traceability - every spec line tied to the case that checks it, and back
- stub - a test double that returns canned answers and checks nothing
- test double - any stand-in for a real dependency in a test, such as a stub, a fake or a mock
- test isolation - every case owning its setup and cleanup, so order and parallelism change nothing
- test pyramid - most checks at the unit level, fewer integration, fewest end-to-end
- unit test - a fast case that checks one unit apart from its collaborators

## Test Selection

- affected tests - the checks a change's files reach through the dependency graph
- dependency graph - the import references between files, walked to find what a change touches
- full regression run - every check on the main branch on a schedule, the net under the selection
- test impact analysis - choosing the checks to run from what a change touches

## Related

- [Craft Terms](../docs/craft-terms.md)
