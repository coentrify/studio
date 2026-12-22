# Code Craft Terms

The established terms of the crafts the code standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Comments And Naming](#comments-and-naming) - names that carry meaning and comments that say why
- [Design Principles](#design-principles) - how responsibilities are split and combined
- [Linting](#linting) - review conventions enforced by tools
- [Parsing And Validation](#parsing-and-validation) - input made valid once where it enters
- [State Modeling](#state-modeling) - one value for the state a thing is in

## Comments And Naming

- code smell - a surface sign that points at a deeper design problem
- escape hatch - a deliberate deviation from a safe default, such as a forced cast or a disabled rule
- intention-revealing name - an identifier that says what a value means, spelled out in full
- self-documenting code - code whose names and structure make a what-comment needless
- why-comment - a comment that gives a reason the code cannot show, such as a hidden constraint

## Design Principles

- boolean flag argument - a flag that switches a unit between behaviors, a sign of two responsibilities
- composition over inheritance - building behavior by combining parts in place of extending a base class
- coupling - how much one unit depends on another's internals
- feature flag - a switch that turns a behavior on or off without a deploy
- generic type - a type parameter, such as `List<T>`, that lets one unit serve many types
- separation of concerns - each unit handling one aspect, kept apart from the others
- single responsibility principle - a unit having one reason to change

## Linting

- autofix - a lint rule's own rewrite of an offending line
- code review nit - a small recurring review remark, worth a lint rule
- dead code - code that runs to no observable effect
- lint rule - a static check that flags a pattern in source
- pinned dependency - a dependency fixed to an exact version or commit SHA
- static analysis - checking code without running it

## Parsing And Validation

- branded type - a primitive tagged with a type of its own, so two IDs never mix
- fail fast - refusing bad input at once, where it can still be reported
- parse, don't validate - turning input into a type that holds only valid values, never a boolean beside the raw value
- primitive obsession - using bare strings and numbers for domain values
- schema validation - checking input against a declared schema at the boundary
- trust boundary - the place where outside input enters the system
- value object - a small type for one domain value, valid by construction

## State Modeling

- boolean blindness - loose flags that together allow impossible combinations
- exhaustive matching - a branch over every variant, which fails to compile when one is missing
- finite state machine - a thing with a fixed set of states and the events that move between them
- make impossible states unrepresentable - a type shaped so an invalid state cannot be built
- reducer - a pure function from the current state and an event to the next state
- sum type - a type that is one of several variants, each with its own data
- typestate - each stage of a thing's life as its own type, so a step takes only the stage it needs

## Related

- [Craft Terms](../docs/craft-terms.md)
