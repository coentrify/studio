# Overview

The Web standards: rules for HTML and CSS.

- [Always Use Design Tokens For Colors](always-use-design-tokens-for-colors.md) - colors only from the project's token layer, which wraps the design system in one place, never raw hex, prefer existing colors
- [Dark Mode Through Tokens](dark-mode-through-tokens.md) - a fill that follows the color mode comes from a token with a dark value, or is a transparent cutout, never a literal override
- [Hidden Attribute Loses To Display](hidden-attribute-loses-to-display.md) - a hidden-toggled element's display rule yields to `[hidden]`, and its closed state is verified by what is painted
- [Transitions Only On User Toggle](transitions-only-on-user-toggle.md) - transitions only on user toggles, never on load or resize
- [Web Craft Terms](web-craft-terms.md) - the established terms of the crafts the Web standards cover, such as animation, cascade and display, design tokens and theming
