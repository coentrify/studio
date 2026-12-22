# Web Craft Terms

The established terms of the crafts the web standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Animation](#animation) - when a change on the page animates
- [Cascade And Display](#cascade-and-display) - which rule wins and what paints
- [Design Tokens And Theming](#design-tokens-and-theming) - colors and sizes from one layer
- [Sass Modules](#sass-modules) - sharing styles between files

## Animation

- easing - the curve of a transition's speed over its duration
- initial render - the first paint of a page, which never animates
- transition - a CSS change of a property over time

## Cascade And Display

- cascade - the order by which competing CSS rules are resolved
- computed style - the final value the browser uses for a property, read to see what paints
- `hidden` attribute - an HTML flag that hides an element through a weak user agent rule
- specificity - the weight of a selector, which decides between rules of one origin
- user agent stylesheet - the browser's default styles, which any author rule overrides

## Design Tokens And Theming

- color mode - a light or dark set of values for one design
- CSS custom property - a variable in CSS, resolved at runtime and open to theming
- CSS mask - a cutout that shows the background through an element
- dark mode - a dark color mode, each value from a token's dark variant
- design token - a named design value, such as a color or a spacing, defined once
- hardcoded color - a literal hex or rgb value, which skips the token layer
- semantic token - a token named for its role, such as `bg-brand-default`, mapped to a raw value
- theming - swapping a product's token values to change its look

## Sass Modules

- load path - a folder Sass searches to resolve a bare import
- module system - Sass's `@use` and `@forward`, which scope members by namespace
- namespace - the prefix a module's members are reached through, taken from its filename
- partial - a Sass file meant only to be imported, named with a leading underscore

## Related

- [Craft Terms](../docs/craft-terms.md)
