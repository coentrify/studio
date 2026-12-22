# Escape Hatch Comments

Remove an escape hatch that is not needed, and give one that stays a short comment saying why. An escape hatch is a deliberate deviation from a safe default or framework norm - `ViewEncapsulation.None`, `ts-ignore`, `eslint-disable`, a forced cast, a `!` non-null assertion, a manual DOM reach.

## Why

A comment keeps every session from flagging the hatch or "fixing" it.

## Confirm It's Needed First

Before keeping an escape hatch, confirm it's required. Many escape hatches are copied along without a need or left over from an earlier approach and disappear once the real cause is addressed. Prefer removing the hatch over documenting it.

## If It Stays, Comment Why

An escape hatch that survives gets a short inline comment stating why. Without the comment the next reader either deletes the hatch - reintroducing whatever it guarded against - or misreads it as accidental. An escape hatch comment is one of the few "why" comments worth keeping: it documents a non-obvious local deviation, not what the code does.

A comment that guards code against a change, such as "do not remove" or "must run first", is a check waiting to be written. The cheapest check that holds the line, a type, a test or a lint, replaces it, and the comment is deleted once the check fails on a planted fault.

## Related

- [No Describe-What Comments](no-describe-what-comments.md)
- [Note Issues](../behavior/note-issues.md)
- [Fix The Root Cause](../behavior/fix-the-root-cause.md)
