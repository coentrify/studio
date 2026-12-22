# Accessible By Default

Every screen works with the keyboard alone, with a screen reader, for low vision and for a user who asked for less motion.

## Why

A control the keyboard or a screen reader cannot reach is a feature some users do not have, and building it in costs less than adding it later.

## How To Apply

- A control is the native element for its job, a `<button>`, an `<a>` or an `<input>`, which brings the focus, the keys and the role with it.
- Everything a mouse can do, the keyboard can do, in the order the screen reads.
- The focused element always shows it, and `outline: none` stands only beside a focus style of the project's own.
- A dialog takes the focus when it opens, keeps it inside, closes on Escape and hands the focus back to what opened it. The native `<dialog>` with `showModal()` does all four.
- Every field has a `<label>`, and its error is tied to it by `aria-describedby` with `aria-invalid` set.
- An icon alone on a control has an accessible name.
- Text holds a contrast of 4.5 to 1 with its background, and large text, icons and a control's edge 3 to 1, checked on the design tokens in every theme.
- Color is never the only sign of a state ([Communicate State](communicate-state.md)).
- Under `prefers-reduced-motion: reduce`, a movement across the screen becomes a fade or an instant change.
- A new screen is walked once with the keyboard alone before it is reported done.

## Related

- [Implementation-Agnostic Locators](../tests/implementation-agnostic-locators.md)
- [Transitions Only On User Toggle](../web/transitions-only-on-user-toggle.md)
