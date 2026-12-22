# Code Principles

Code follows four principles: a single responsibility, composition over extension, generic types, and responsibilities kept apart.

## Why

Code with a single responsibility per piece stays stable.

## Single Responsibility

- A piece of code should do one thing. Coupling several responsibilities into one unit via flags or conditionals is a split signal.

## Composition Over Extension

- Compose, don't extend.

## Generic Types

- Take content whose type varies as a type parameter, such as `List<T>`, also when the types share no base interface.

## Decouple Responsibilities

- Branching on caller identity (which application, which role) inside a shared unit means the responsibilities should live in separate units.
- An effect and its source stay apart:
  - The target carries a generic state (`isEnabled`, a discount factor) and never names what grants it.
  - The source declares what it grants in configuration (`enablesExport: true` on the granting plan), and a mapper of its own resolves it.
- A target flag that names its source (`isWaitingForX`) is fundamentally bad design. The pattern applies to every modifier, permission and feature flag.

## Reader Load

- A layer that only passes a call on, such as a wrapper with one caller or an adapter with one implementation, is folded into its caller, apart from a seam a standard asks for ([Thin Wrappers In CI And Hooks](../scripts/thin-wrappers-in-ci-and-hooks.md)).
- State takes the narrowest scope that serves it, so a reader finds where a value comes from and what changes it in one place.

## Related

- [Make Impossible States Unrepresentable](make-impossible-states-unrepresentable.md)
- [Parse At The Boundary](parse-at-the-boundary.md)
