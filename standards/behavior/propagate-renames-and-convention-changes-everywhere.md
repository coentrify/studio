# Propagate Renames And Convention Changes Everywhere

When you rename a concept, file, route or label, update every reference in the same change: sibling docs, links, specs, labels. Never fix one reference and wait to be told to "align the others". A changed doc or code convention updates every page that states it in the same change, and its existing occurrences go to a sweep, filed as debt ([Sweeps Enumerate Into Tech-Debt First](sweeps-enumerate-into-tech-debt-first.md)). A new concept, or a change to one, updates in the same change every page that states a rule the concept bends. A new internal interface moves every caller over and deletes the old one in the same change, with no layer kept for compatibility where nothing outside the codebase depends on it.

## Why

A name or a convention reads the same in every place.

## How To Apply

Enumerate first: grep the old term to list every site. Where the meaning changes too, grep the old wording as well, since a paraphrase names a concept without its name. Sweep all the sites. Re-grep afterward to confirm no site remains.

A new concept is grepped by the terms of every rule it bends, beyond its own name, since a page that states the old rule never names the new concept. A new way to close a ticket, say, greps the existing ways: done, archive, verdict. Every hit is read for a line the concept makes untrue, such as a list of cases, an "only", an "every" or "the one exception".

## Related

- [Review Changes Before Reporting Done](review-changes-before-reporting-done.md)
- [Always Work From A Plan](always-work-from-a-plan.md)
