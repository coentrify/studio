# Overview

The E2E standards: end-to-end tests.

- [E2E Assert Before Interacting](e2e-assert-before-interacting.md) - assert presence before interacting
- [E2E Craft Terms](e2e-craft-terms.md) - the established terms of the crafts the E2E standards cover, such as browser automation, mocking, spec organization
- [E2E Test Conventions](e2e-test-conventions.md) - one spec per feature, use-case titles, @use-case tags
- [E2E Tests Must Demonstrate Behavior](e2e-tests-must-demonstrate-behavior.md) - check stills of the change, cover the opposite cases
- [One Check For Many Canvas Clicks](one-check-for-many-canvas-clicks.md) - many canvas clicks get one visibility check, then go through page.mouse
- [Real Input For Frame Races](real-input-for-frame-races.md) - frame races need real mouse input, not dispatched events
- [Substring Locator Collisions](substring-locator-collisions.md) - new UI text can collide with substring locators
- [Time In A Browser Case](time-in-a-browser-case.md) - the context owns the page's clock, a seed is made after the app's last save of its own, and a rest is a stretch of time
- [Use The E2E Pipeline For Browser Probing](use-the-e2e-pipeline-for-browser-probing.md) - probe live DOM through a Playwright spec, not ad-hoc scripts
