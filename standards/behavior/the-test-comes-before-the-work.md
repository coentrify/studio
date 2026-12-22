# The Test Comes Before The Work

Whoever designs a thing also writes what makes it good and how that is tried, before anyone builds it. The builder builds toward it, and the tester judges by it alone.

## Why

A test written after the work tests what was made. Written before, a test holds what was wanted, and the work is right the first time more often than it is redone.

## Writing The Test

- Each criterion comes with the way to try it: what to do, and what then shows.
- What code can check is a check: a number, a contrast, a size, an answer of a service.
- What only an eye can judge is an open question, the answer it should get, the yardstick and the lowest score that passes ([Quality Has A Number](quality-has-a-number.md)).
- A feature's tests stand in its spec ([Feature Spec Template](../docs/feature-spec-template.md)), and those of a look under its ticket's Visual Quality.
- The test is tried before the build, on the product as it is or on a bad example, and fails there. A test that passes already tests nothing.

## Holding To It

- The builder never changes a criterion, its test or its bar. One that cannot hold goes back to the designer.
- The tester gets the criteria and their tests, and none of the design's reasoning or the builder's report.
- What the tester finds beyond the criteria becomes a criterion for the next of its kind, where it would come back.

## In Proportion

- A change a check already covers needs no new test.
- The first of a kind gets the most care, since the rest of its kind take over its tests.

## Related

- [The Ask Is Worked Out First](the-ask-is-worked-out-first.md)
- [Always Verify Before Reporting Done](always-verify-before-reporting-done.md)
- [Feature Workflow](feature-workflow.md)
