# Design By Decomposition

A thing is designed in two parts. The design picks its approach and decomposes the thing into a tree of parts, its spec. The making builds each part from the spec, from what the project already has first, and checks the result against the spec and its source.

## Why

A thing designed as one whole leaves its small parts undecided: a surface without its material, a small part that does not read, a part sized against the whole and not against what it sits in. Decided in its place, each part gets its own decision, and a check against the source catches what drifted.

## Part 1: Design

- [The Approach](#the-approach)
- [References](#references)
- [The Part Tree](#the-part-tree)
- [The Spec](#the-spec)

### The Approach

- The design works out a picked concept ([Concepts Come Before The Design](concepts-come-before-the-design.md)), and a whole product the picked pictures of its key moments ([A Product Is Seen Before It Is Taken Apart](a-product-is-seen-before-it-is-taken-apart.md)).
- The design picks its approach first, and the ticket names it.
- Composition from references, for a thing that exists in the world: the references are gathered first, then decomposed. Most things are designed this way.
- Engineering from the need, from first principles, for a thing whose world has rules other than reality's. For a thing that exists, engineering from the need reinvents the wheel.
- A UI is composed the same way: a page into its regions, a region into its components, a component into its parts.
- Each part picks its own approach. A car is composed from references, and its signature gadget is invented: Unique Where It Counts decides which parts are invented, and the rest follows best practice.
- A part with no precedent that is costly to undo, such as a data shape or a boundary between modules, is sketched in two different shapes before one is built. The pick is the shape where each piece of state has one owner and a caller needs to know least.

### References

- A thing of primary importance, such as the hero's car, takes the director's references, asked for before the design.
- Any other thing takes references the agent picks from its context, such as a chair for a luxury hotel suite or a couch for an office, named for a veto ([Flag Every Addition Of Your Own](flag-every-addition-of-your-own.md)).
- The agent picks from the project's taste first: what fits and what does not, per kind, each with its reference and its reason, kept with the project's style.
- Each pick the director keeps, overturns or gives joins the taste with its reason, so the agent's next picks move toward the director's.
- Where the kind varies widely, several references are analyzed together as a compound reference, and the spec names which of two kinds it is.
- References that show one idea, such as two chairs of the kind a room wants, are averaged: the spec takes what they share, and drops what is odd to one of them.
- References picked for what makes each one iconic, such as two famous cars, give their iconic elements whole: each element and the base come from one reference, never an average of two, which keeps the iconic part of neither.

### The Part Tree

- The thing is decomposed into a tree of parts, down to the parts the build makes.
- Each part first answers why it is like this and what qualities it has. The answers grow more specific toward the leaves: the whole thing's why is broad, and a leaf's is narrow and concrete.
- A part's material, texture and size follow from its why and its qualities, never the other way round. A porch exists to shelter the door and to be stood on outdoors, so it is sheltered, walked on and weathered, and its floor, walked on outdoors under a roof, is worn planks.
- Each part is decided against its parent and its children alone: its material, its texture, its size, how it sits in its parent and how it holds its children.
- A part is judged one level up and one level down, never from the top node, so each decision keeps its focus and its scope.

### The Spec

- The analysis or the invention ends in the spec: the part tree, each part with its why, its qualities, its material, its texture, its size and what it touches ([A Part Names What It Touches](a-part-names-what-it-touches.md)).
- The build works from the spec. A choice the build needs and the spec lacks goes into the spec first.

## Part 2: Make

- A part is built from what the project already has first, at every level: a flavor or a pattern for a design choice, a component for a UI, and a material, a texture or a shared part for an asset. A chair's wooden legs take the wood texture the project already holds.
- A new building block is made only where none fits, and joins the project's library for the next thing.
- A thing is made in stairs: the cheapest step first, each checked before the next, so a flaw shows where it costs least. A flaw goes back to the step that made it.
- A flaw in a generated output is traced to its source data before its generator is changed.
- A generator takes its seed as an input, so any output is made again, and is checked at each parameter's extremes and at several seeds, never at its defaults alone.
- An asset climbs from its measures to its front, side and back drawings to its model.
- A level climbs from its blockout to its art pass, a UI from its wireframe to its mockup to its build, and a melody from a sketch to its arrangement and its mix.
- A game's phases are the same stairs at the scale of the whole game: paper before a prototype, and a prototype before the build.
- The result is checked against its spec, then against its references side by side, or against its principles where it was invented.
- A builder's self-review walks the tree, one part at a time, and reads each part's material back against its why.
- A part that needs craft, rejected a second time, is no longer patched. The part's next round opens with research of professional practice: tutorials, books, talks and open production files. A term the research finds joins its module's craft terms ([Craft Terms](../docs/craft-terms.md)).
- The sources stand on the part's process page, or in its ticket where it has none, each with what it teaches, before the rebuild begins.
- The rebuild may start from scratch and keep nothing of the rejected build.
- The report names the sources and what each changed.

## How To Apply

- The work runs seen, reasoned, then back to the whole: the whole and its references are seen first, the parts are reasoned one by one, and the result is held against the whole again.
- An asset's ticket holds its approach, its references and its part tree in its Solution before the build, each part with its why, its qualities and what varies from copy to copy, and each leaf with its material and texture.
- Asset Layers stays the chain from the style to the files, between assets. Decomposition works inside one asset, between its spec and its files.
- A screen's design walks its tree the same way, from the page to the parts of its components ([Walk The User's Journey](../ui/walk-the-users-journey.md)).

## Related

- [Build In Passes](build-in-passes.md)
- [Walk The User's Journey](../ui/walk-the-users-journey.md)
- [Flag Every Addition Of Your Own](flag-every-addition-of-your-own.md)
- [Docs Are Hierarchical, Explicit And Short](../docs/docs-are-hierarchical-explicit-and-short.md)
