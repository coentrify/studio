# Overview

The Code standards: rules that hold in any language.

- [Code Craft Terms](code-craft-terms.md) - the established terms of the crafts the Code standards cover, such as comments and naming, design principles, linting
- [Code Principles](code-principles.md) - single responsibility, compose don't extend, generic types, no caller-identity branching
- [Escape Hatch Comments](escape-hatch-comments.md) - remove an escape hatch if possible, otherwise a why-comment
- [Make Impossible States Unrepresentable](make-impossible-states-unrepresentable.md) - one state type with a variant per state and one transition function, never loose boolean flags
- [Name By Concept, Not Copy](name-by-concept-not-copy.md) - identifiers name the concept, never the UI copy
- [No Abbreviated Names](no-abbreviated-names.md) - spell out every identifier
- [No Describe-What Comments](no-describe-what-comments.md) - no comments describing what code does. Behavior lives in docs
- [Parse At The Boundary](parse-at-the-boundary.md) - input parsed once where it enters, into a valid type, and a type per domain value
- [Pre-Empt Recurring Code-Review Nits](pre-empt-recurring-code-review-nits.md) - pre-empt recurring review nits and lint-enforce them
