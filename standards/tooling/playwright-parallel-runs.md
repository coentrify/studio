# Playwright Parallel Runs

Playwright runs share the machine lightly, and end in a result that can be trusted.

## Why

Runs on a shared machine should not get in each other's way, and each should end in a result that can be trusted.

## On A Shared Machine

- While builders work side by side, every agent's Playwright run takes its workers from the machine's free capacity, one at least, and runs only the touched spec. Playwright's default workers take every core, whatever else runs, and slow every process on the machine.
- Suites run under the suite lock the quiet runner takes. The lock admits suites side by side within the machine's free capacity, and a suite that fails beside others runs again alone, since a case that waits on the clock or a frame fails now and then under another suite's load.
- When the machine is loaded, the agents on debt pause first.
- An agent never adds load of its own making, busy loops or CPU burners, to reproduce or steady a flaky case ([Main Stays Green, Work Stays Clean](../commits/main-stays-green-work-stays-clean.md)).

## A Full Suite

A full browser suite runs as one background command with a time limit above the suite's length, gated on its exit code. A killed run proves nothing.

A full suite that runs while no builder works, such as at a version's close, takes its workers from the free capacity: the core count less the load, from the load line the main checks print, and one at least. A suite that still outlasts the limit is split.

Where a suite outlasts the longest a background command may run, it splits into parts:

- As many parts as bring each under the limit, as many at once as the free capacity holds, each on its own port, in its own background command and gated on its own exit code.
- Each part gets its own output folder (`--output`) and its own html report folder (`PLAYWRIGHT_HTML_OUTPUT_DIR`). Two runs sharing Playwright's artifact folder delete each other's traces.
- The parts share one build: the first part's web server builds, and every other part gets a static server of its own on that output, started once the build is up. Two web servers building into the same folder at once collide.
- Never point a part at another part's server, which stops when that part ends.
- A case that fails under that load and passes alone is a flaky case ([Main Stays Green, Work Stays Clean](../commits/main-stays-green-work-stays-clean.md)).

## Related

- [Gate Commits On Exit Codes](../commits/gate-commits-on-exit-codes.md)
