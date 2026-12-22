# Overview

The Tooling standards: development tools.

- [Browser Captures Go To Disk](browser-captures-go-to-disk.md) - base64 captures go to disk through a script, never by hand
- [Defer Tooling Until The Cost Shows Up](defer-tooling-until-the-cost-shows-up.md) - add heavy tooling only once its absence costs something
- [Lightweight Test Reporting Only](lightweight-test-reporting-only.md) - reporting shows only whether the suite is green
- [Node Versions](node-versions.md) - a Node major in Long-Term Support
- [Parallel Agents](parallel-agents.md) - a git worktree, an e2e port and a scratchpad per agent. Reset to main first, never stash a shared tree, commit then rebase, the model picked by the ticket, a story lands through the project's merge script, clean up only after git cherry
- [Playwright Parallel Runs](playwright-parallel-runs.md) - workers from the machine's free capacity, no load an agent makes, and a full suite as one background command, in parts only past its limit
- [Read Before You Truncate](read-before-you-truncate.md) - read a file into a variable before opening it for write
- [Tooling Craft Terms](tooling-craft-terms.md) - the established terms of the crafts the Tooling standards cover, such as codemods, dependency management, docs site
