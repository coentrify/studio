# A Script Ends As Its Event Loop Drains

A Node script a project runs, a check, a hook or a landing step, sets `process.exitCode` and ends once nothing is left to run, never by `process.exit()`.

## Why

`process.exit()` can hang a run after its last line on Node 26, holding up every step chained after it, and can cut off output still on its way to a pipe, a check's verdict included.

## How To Apply

- A script sets `process.exitCode` and returns from its top level.
- An early end, from the top level or a function, returns from a `main` function, or throws an error a handler of the script's own turns into `process.exitCode`.
- No error goes uncaught. A handler on `uncaughtException` prints the stack and sets the exit code to 1.
- A script leaves no handle open: a timer, a server or a child process of its own is closed or unreferenced before the end.
- ESLint's `n/no-process-exit` refuses `process.exit()` in a project's scripts.
- In coentrify's own scripts, `Exit` in `tools/scripts/exit.mjs` is that handler, and a test refuses `process.exit(` in any script.

## Related

- [Thin Wrappers In CI And Hooks](thin-wrappers-in-ci-and-hooks.md)
- [Gate Commits On Exit Codes](../commits/gate-commits-on-exit-codes.md)
