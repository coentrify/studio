# Never Obscure Information The User Needs

Information the user acts on must reach the screen intact. Collapsing distinct states into one, or presenting choices the user can't tell apart, obscures information: a high-severity correctness problem, never a cosmetic one, and never taken lightly.

## Why

The user acts on information that is whole and true.

## How To Apply

- A presentation map (mapper or view-model) that sends several distinct source values to one target is suspect. Confirm each collapse is equivalent. A collapse that drops a state the user must see is a high-priority bug and a sweep across the other mappers.
- Cover every source enum value in mapper tests and assert distinct, faithful outputs.
- A control whose options share a label for distinct entities is an ambiguous choice: add a disambiguator (such as a location suffix) and flag it explicitly as ambiguous or missing information.
- When unsure, preserve a distinction over a tidier display.

## Examples

- A mapper that folds a distinct status into another, expired shown as pending, makes the user act on the wrong urgency.
- A filter that lists same-named entities by name alone hands the user a choice that cannot be made correctly.

## Related

- [Communicate State](communicate-state.md)
- [Realistic Test Data Variance](../tests/realistic-test-data-variance.md)
- [Test Design](../tests/test-design.md)
- [Note Issues](../behavior/note-issues.md)
