# The Gap Analysis Of Docs, Specs And Cases

Every spec line is checked by one case at the lowest level that can check it, and every case runs for a line, so the docs, the specs and the cases tell one story.

## Why

A line without a case is a claim no one checks. A case without a line checks what no one asked for and costs every run.

## The Rules

- Every spec line has one case, at the lowest level that can check it ([Test Design: The Browser Suite](test-design-the-browser-suite.md#the-pyramid)).
- No case runs without a spec line it checks.
- A line is called unmet only after a search of the whole code, never from the line's own module alone.
- A check that cannot fail on its own fault is removed, or rebuilt until a planted fault fails it ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).

## The Method

- Read every line of the feature's spec, and every line its docs state that the spec leaves out.
- Find the case that checks each line, then the level the line belongs at.
- A rule, a count or a chance belongs in a unit case.
- A look, a place or a text of one component belongs in a story.
- Only what needs the running product belongs in a browser case.
- A line checked higher than it needs moves to the lowest level that can check it, and its higher case is merged or dropped.
- A line with no case gets one at its level, written before the code it checks.
- Every case names the lines it checks, by the spec's ids or its title.
- A case that names no line is dropped, or its line is added to the spec with the director's say.
- A line that leans on a word with no measure, such as "a little" or "soft", is left without a case and named for the director.

## Calling A Line Unmet

- The search names the words it looked for, so a reader can repeat it.
- A line the product meets and no case checks is a gap to close.
- A line the product fails is a finding, filed as a bug.

## A Check That Cannot Fail

- A story that renders a state with no expectation checks nothing, and gets an expectation or goes.
- A check that still passes after the code it covers changed may describe code that no longer exists. A change to covered code rereads the check against the new code, and a failure is replayed on the real code to tell drift from a bug.

## The Done Part

The Done part holds one list per outcome:

- Closed: each line with the level and the file of its new case.
- Covered: each line with its case and how the cover is known.
- Left without a measure: each line with the word that has none.
- Dropped: each removed case with the case that covers its lines now.

## Related

- [Test Design](test-design.md)
