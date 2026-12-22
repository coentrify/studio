# Consolidation Is A Phase Of Its Own

A project that grew without shared parts, such as a portal whose every page styles its own buttons and tables, is brought together in a phase that does nothing else.

## Why

Parts brought together in passing leave one more variant beside the old ones. Done on purpose, consolidation gives each thing one home and one job, and every page gains what one page had.

## Before The Phase

- The agent that meets the growth names it to the director and proposes the phase. Until the phase starts, a small ask, such as one more button, takes the best look that stands and is made as the first shared component, in one ticket. The old parts stay as they are.
- The director opens the phase, and its goal names what is brought together: the buttons, the tables, the calls to one API.
- No feature lands in the same stretch while the phase runs.
- The behavior and the look as they are get their tests and captures first, so a change shows.

## The Steps

- Inventory: every instance is found and listed with its differences ([Sweeps Enumerate Into Tech-Debt First](sweeps-enumerate-into-tech-debt-first.md)), and all of them stand side by side on one sheet.
- Vibe: the feeling the product goes for is written down and judged, since a system drawn from a weak look spreads it ([A Product Is Seen Before It Is Taken Apart](a-product-is-seen-before-it-is-taken-apart.md#a-product-that-stands)).
- System: the design system is drawn from the best of what stands, filled where it lacks, and shown to the director ([A Few Before Many](a-few-before-many.md)).
- Extract: each part gets its one home, such as a button component, and looks exactly as before, each difference a named variant with its old values, marked as leaving where the system has no place for it.
- Converge: the variants are merged into the few the system needs. The director sees which ones go, old beside new, before the pages change.
- Clean: the old markup, styles and helpers leave with the last page that used them.
- A few pages go through every step first. The rest follow once those hold.

## What Turns Up

- A part in one home shows what it could do everywhere: the sorting one table had is now an option for each.
- Each such find is listed with what it gives the user and where. The director picks, and none is switched on unasked.
- A difference that looks like drift and turns out to have a reason becomes a variant with that reason.
- A bug found in one copy is looked for in all of them.

## The End

- The phase ends when every listed instance is moved or kept with its reason, and a check refuses a new part made outside its home, such as a bare button in a page.

## Related

- [Project Lifecycle](project-lifecycle.md)
- [Quality Has A Number](quality-has-a-number.md)
