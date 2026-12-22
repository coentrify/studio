# Always Use Design Tokens For Colors

Every color comes from the project's own token layer, which wraps the design system's tokens in one place: its SCSS namespace, the custom properties it documents as public, or a token object in code. Components use the token layer, such as `color.$bg-brand-default`. Never hardcode a hex or rgb literal, never invent your own color, and never reach past the token layer to the design system's own variables.

## Why

Every color follows the design system, its themes and its renames included.

## How To Apply

- The token layer stands before the first component, with the few tokens it needs ([A Few Before Many](../behavior/a-few-before-many.md)).
- Where the token layer is SCSS, color is pulled from its `@use`'d namespace: `@use '...scss/color'; stroke: color.$bg-brand-default;`. The same discipline as for color covers spacing, radius and typography tokens.
- When a color is dynamic or chosen in TS, the component emits a key or variant, never a hex or a `var(--...)` string, and the SCSS maps that key to the token (a modifier class, an `@each` over a `$key: color.$token` map). SVG `stroke=`/`fill=` presentation attributes can't resolve an SCSS token, so bind a class instead of a style string.
- A scene drawn in code, such as a canvas, reads its colors from the token layer's object in code.
- Pick an existing color as it is before any new one: no lightened, darkened or blended shade of a token for a new element when an existing color reads well.
- A missing token is added to the project's own token layer, in a ticket of its own and with its role ([A Base Is Made With The Same Care](../behavior/a-base-is-made-with-the-same-care.md)), never a raw value in its place. Where the design system is large and mature enough to have owners, the gap is surfaced for them ([Library Feedback](../docs/library-feedback.md)).
- Lint against raw hex and the design system's own variables in component code outside the token layer ([Pre-Empt Recurring Code-Review Nits](../code/pre-empt-recurring-code-review-nits.md)).
- A design system variable used directly bypasses the token layer, and breaks when the design system renames it.
- A color literal, even one that equals a token, is a magic value per color mode: it drifts from the palette, has to be found again for every new mode, and skips theming.

## Related

- [Dark Mode Through Tokens](dark-mode-through-tokens.md)
- [Don't Introduce Tech Debt](../behavior/dont-introduce-tech-debt.md)
