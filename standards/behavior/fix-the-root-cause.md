# Fix The Root Cause

A fix starts by asking whether the state that broke should exist at all, so a guard never hides the bug that made it.

## Why

A guard, a retry, a clamp or a swallowed error on a state that should never exist makes the symptom go away and leaves the cause to break something else.

## How To Apply

- A legitimate state, such as an empty list or a lost connection, is handled where the code broke.
- A state that should never exist is traced back to the code that made it, and fixed there.
- A guard on a state that should never exist is no fix, and stays out of the change.
- A hypothesis the evidence refutes is reverted with everything it motivated, so every line that ships traces to evidence.
- A deep dig ends with a cheap signal that is always on, such as an assertion or a log line, that would have shown the fault at once.

## Related

- [Stuck Means An Earlier Step](stuck-means-an-earlier-step.md)
- [The Quality Of The Question](the-quality-of-the-question.md)
- [Escape Hatch Comments](../code/escape-hatch-comments.md)
- [Understand The Need](understand-the-need.md)
