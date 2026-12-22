# Technical Debt

- Fixed waits in the page tests (`medium`)
- The page's own script is not linted (`low`)
- No time budget on the page tests (`low`)

## Fixed Waits In The Page Tests

Severity: medium

The page tests wait a fixed time after a scroll and an order, so they are slow and can fail on a busy machine. Done when each case waits on a state the page shows and the list in the hygiene test is empty ([Time In A Browser Case](../../standards/e2e/time-in-a-browser-case.md)).

## The Page's Own Script Is Not Linted

Severity: low

The lint reads the scripts and the tests, and not the script inside the page. Done when the page's script is held to the same rules.

## No Time Budget On The Page Tests

Severity: low

[Test Design: The Browser Suite](../../standards/tests/test-design-the-browser-suite.md) asks for a time budget per machine. Cloud containers have no fixed name to hold a budget to. Done when a whole run past its budget fails.
