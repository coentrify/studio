# Make Impossible States Unrepresentable

A thing that moves through states holds one state value, a type with a variant per state, and changes it through one transition function. Loose boolean flags never stand in for a state.

## Why

Two flags make four combinations, and a state machine with three states lets only three exist. The type checker then refuses the fourth, the one no code was written for.

## How To Apply

- Model the states as one type with a variant per state: a discriminated union in TypeScript, an enum with data in Rust, a sealed class in Kotlin.
- A variant carries the data only that state has: the result in a loaded state, the error in a failed one.
- One transition function takes the current state and an event, and returns the next state. No other code assigns the state.
- A check reads the variant, never a flag: `state.kind === 'failed'`, never `hasError && !isLoading`.
- A branch over the variants is exhaustive, so a new state breaks every branch that forgets it at compile time.
- Where calling a step out of order costs something, such as sending an unverified order, each stage of the thing's life is a type of its own, and the step takes only the stage it needs (typestate).

## Examples

- TypeScript: `type Fetch = { kind: 'idle' } | { kind: 'loading' } | { kind: 'loaded'; items: Item[] } | { kind: 'failed'; error: string }`, never `isLoading`, `hasError` and `items` side by side.
- Rust: `enum Fetch { Idle, Loading, Loaded(Vec<Item>), Failed(String) }`, matched with `match`.
- Typestate: `send(order: VerifiedOrder)`, where only `verify(order: DraftOrder): VerifiedOrder` makes a verified order.

## Related

- [Code Principles](code-principles.md)
- [Parse At The Boundary](parse-at-the-boundary.md)
