# Time In A Browser Case

A browser case that holds or reads time follows the page's clock, the order of its saves and how long a thing stays put, so it holds on a busy machine too.

## Why

Browser cases that hold or read time pass alone and fail under load, and the cause hides in time the case never looked at.

## How To Apply

- The browser context owns the page's clock, never the page. A case that opens more than one page in a context lets the held clock go between the openings, or reuses one page.
- A seed is dated when it is made, and an app that saves on its own, such as a game with an autosave, saves again behind it. A case leaves the running app before it seeds, so the seed is dated after the last save and the load never finds it outdated.
- A case waits on a state the page shows, never on a fixed time.
- A thing at rest is a stretch of the page's time in one place, counted in the page's frames or the held clock. Two looks that agree are no rest: they catch the slow start of a push, or the tail of an ease-out.
- A typed text or a fall is read off its own animation, held at set points.
- A stretch where nothing should happen runs on the page's own time: the fake clock's timers and the page's animations stepped together, since a fake clock leaves CSS and Web Animations on real time.
- An animation held still within its delay drops out of the page's list of animations, so the stepper keeps its own list of the ones it holds.

## Fixed Waits

- A project lists the fixed waits it still has, per file of its browser suites, and the list only shrinks.
- A hygiene case counts the fixed waits per file, and fails a file over its listed count or a list entry over its file's count.
- The case's failure names this standard and the fix: the case waits on a state the page shows.

## Related

- [E2E Tests Must Demonstrate Behavior](e2e-tests-must-demonstrate-behavior.md)
- [Real Input For Frame Races](real-input-for-frame-races.md)
- [One Check For Many Canvas Clicks](one-check-for-many-canvas-clicks.md)
