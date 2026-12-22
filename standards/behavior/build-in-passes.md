# Build In Passes

Work goes from coarse to fine in passes: the idea, its structure, a proof in the real context, its quality, and its detail. The first passes settle the idea, and every later pass refines that same idea without changing it.

## Why

Detail never makes an unclear thing clear, and a decision changed late costs every pass built on it.

## The Order

- The intent comes first: what the thing is for and who it is for, written as its spec ([Feature Workflow](feature-workflow.md)).
- The structure follows: the fewest parts and beats that carry the idea, such as an animation's key poses, a game's loop in a greybox or a page's hierarchy.
- The proof follows the structure: the structure runs in its real context, such as the game, the page in a browser or the code end to end.
- The quality follows the proof: how the parts join and move, such as spacing, layout or the shape of the code.
- The detail comes last: the finish, such as a face, a light or an animation of a state.
- A pass holds the decisions that matter most and cost most to change late, before the passes that rest on them.

## A Pass

- Each pass ends on a gate in the real context: a check, a capture or a playtest, never a look at the parts alone ([Always Verify Before Reporting Done](always-verify-before-reporting-done.md)).
- The gate is called by an agent other than the maker before the next pass starts, so nothing is dressed up that does not hold yet.
- A pass that fails its gate is reworked in its own pass, never carried on.
- A later pass never repairs an earlier one: a structure that does not read goes back to its pass, however much detail waits.
- A change to the idea goes back to the first pass, its spec, and the passes after it follow.

## The Three Axes

- [Design By Decomposition](design-by-decomposition.md) splits a thing into its parts, in space.
- Building in passes takes each part from coarse to fine, in time.
- [A Few Before Many](a-few-before-many.md) takes a kind from its first few to all of them, in number.
- What a part sits on is accepted before the part is judged, such as a page before its button and a face before its beard. The part is then made for what it sits on, in the same style and at the same level of detail.
- A thing is decomposed first, and each part then goes through its passes. The first few of a kind go through every pass before the many begin.

## Instances

- Loop First - a game's loop is fun in a greybox before anything is built on it
- Asset Layers - an asset decided from the style down to its files
- Animating In Passes - an animation from its spec through the blocking, the spline pass and the polish
- Game Phases - a game from its concept to its release

## Related

- [Design By Decomposition](design-by-decomposition.md)
- [Feature Workflow](feature-workflow.md)
- [Understand The Need](understand-the-need.md)
