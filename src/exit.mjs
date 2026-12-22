// Ends a script as its event loop drains, never by process.exit(), which can hang on Node 26 and cut off output
// still on its way to a pipe (A Script Ends As Its Event Loop Drains).
//
// A script imports Exit and throws new Exit(code) to end early, from its top level or from a function. A handler
// set as this module loads turns an Exit into process.exitCode, and any other error into its stack and exit code
// 1, so no error goes uncaught and the process ends once nothing is left to run.
export class Exit extends Error {
  constructor(code) {
    super(`exit ${code}`);
    this.code = code;
  }
}

process.on('uncaughtException', (error) => {
  if (error instanceof Exit) {
    process.exitCode = error.code;
    return;
  }
  console.error(error?.stack ?? error);
  process.exitCode = 1;
});
