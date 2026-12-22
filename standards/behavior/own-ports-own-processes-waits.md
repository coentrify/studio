# Own Ports, Own Processes: Waits

How an agent waits on a run of its own, so every wait ends in time. The ports and processes themselves are in [Own Ports, Own Processes](own-ports-own-processes.md).

## Why

A wait with no cap, or one that polls a process by pattern, runs for hours when the line it waits for never comes.

## Wait On Your Own

- A background run is waited for by the notice the agent's app gives when its command exits, or by a loop on the run's output file with a cap, such as `timeout 600 sh -c 'until [ -s run.log ]; do sleep 5; done'`.
- Every wait holds a cap, a timeout, a counter or a deadline, so a line the run never prints ends the wait in time.
- A loop never polls a process by pattern, with `pgrep -f` or `ps | grep`. The agent's app runs the loop in a shell whose command line holds the pattern, so the pattern matches the loop's own shell, and the loop never ends.
- The Wait Gate, a base script in the tools, refuses a loop that polls a process by pattern, and a loop that waits on a file with no cap, before it runs.

## Related

- [Own Ports, Own Processes](own-ports-own-processes.md)
