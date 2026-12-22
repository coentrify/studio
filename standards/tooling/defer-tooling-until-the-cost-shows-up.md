# Defer Tooling Until The Cost Shows Up

Don't add heavyweight tooling (reporting dashboards, contract testing, visual regression, accessibility automation, monitoring SaaS) preemptively. Wait until the cost of not having the tooling becomes concrete, then add it.

## Why

The project carries only the weight it needs.

## How To Apply

- Don't pre-commit to heavyweight tooling as "phase 2" or "we'll add it later" - that signals it's coming, which it isn't until the cost is concrete.
- When evaluating a tool, name the specific cost that justifies it. "Drift is happening and the mock layer no longer reflects production" beats "we should probably add contract testing".
- Maturity bumps the threshold. As a workspace climbs the [Workspace Levels](../docs/workspace-levels.md), lighter alternatives start to visibly fail: that is the signal heavy tools have earned their keep, never a calendar milestone.
- A design system and its styleguide are no such tooling: both stand from the first component, since their absence costs most once it shows ([A Few Before Many](../behavior/a-few-before-many.md)).
- Tooling carries weight: setup, a learning curve, an integration surface, CI minutes and maintenance.

## Related

- [Workspace Levels](../docs/workspace-levels.md)
- [Lightweight Test Reporting Only](lightweight-test-reporting-only.md)
