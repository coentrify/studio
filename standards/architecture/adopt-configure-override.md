# Adopt, Configure, Override

Anything made to be reused across projects comes in three layers. A project adopts the defaults, configures where it differs, and overrides where it wants something of its own.

- Defaults: it just works. Adopting asks for no choices, and out of the box what is adopted does everything it finds relevant.
- Configs: choose your flavors. The named choices the thing offers, picked where projects differ.
- Overrides: customization. What a project changes for itself, past the choices on offer.

## Why

Reuse costs the least code and time.

## How To Apply

- A default just works, a flavor is thought out beforehand and easy to pick, and an override is there for the custom case and the escape hatch, only when needed.
- The default path asks nothing. The person is involved only for a decision that is theirs to make.
- A choice becomes a config only once projects differ on it. Until then the choice is a default.
- Each layer has a place of its own. A default is never edited to configure or to override, which keeps an update of the defaults mechanical.
- An override may drift for good. Offering an override back to the source is the exception, kept for what clearly holds in general.
- The rule applies to a library, a design system's tokens, a set of rules and a project template alike.
