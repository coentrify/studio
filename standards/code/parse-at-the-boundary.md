# Parse At The Boundary

Input is parsed once, where it enters the system, into a type that holds only valid values. Code past the boundary takes that type and checks nothing again.

## Why

A check that returns a boolean leaves the value as raw as before, so every function after it checks again or trusts blindly. A parsed type carries the proof with it, and the compiler refuses raw input where valid input is due.

## How To Apply

### The Boundary

- A boundary is any place input enters: a request, a form, a file, an environment variable, a response from another service.
- The parser at the boundary returns the valid type or a failure, never the raw value beside a boolean.
- A failure is handled at the boundary, where the input can still be refused or reported.
- Core code takes the parsed type alone, and holds no null check or validity check on it.

### A Type Per Domain Value

- Each domain value gets a type of its own: an ID, an email, an amount of money.
- Two values of one primitive type, such as a user ID and an order ID that are both strings, never pass for each other.
- Only the value's parser makes the type, so holding one means it was parsed.
- The language's own means serve: a branded type in TypeScript, a newtype in Rust and Haskell, a value class in Kotlin, `NewType` in Python.

## Examples

- TypeScript: `type UserId = string & { readonly brand: 'UserId' }`, made only by `parseUserId(raw: string): UserId | ParseError`.
- TypeScript: a schema library such as Zod parses a request body into its type at the route, and the handler takes the type.
- Rust: `struct Email(String)`, made only by `Email::parse(raw: &str) -> Result<Email, ParseError>`.

## Related

- [Make Impossible States Unrepresentable](make-impossible-states-unrepresentable.md)
- [Code Principles](code-principles.md)
