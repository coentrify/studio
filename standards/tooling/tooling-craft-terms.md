# Tooling Craft Terms

The established terms of the crafts the tooling standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Codemods](#codemods) - rewriting code by its syntax tree
- [Dependency Management](#dependency-management) - keeping dependencies current
- [Docs Site](#docs-site) - the wiki served from the docs folder
- [Mocking](#mocking) - developing against stand-ins
- [Parallel Agents](#parallel-agents) - several agents working one repository
- [Safe File Edits](#safe-file-edits) - scripted edits that never lose work
- [Test Runs](#test-runs) - running suites on a shared machine
- [Unattended Machine](#unattended-machine) - a machine that runs with no one at it

## Codemods

- abstract syntax tree - the parsed structure of source code, matched in place of its text
- codemod - a scripted rewrite of many files at once
- dry run - a run that prints the changes it would make without applying them
- lint rule - a static check that flags a pattern in source, kept after a sweep
- structural search and replace - finding and rewriting code by its syntax, blind to whitespace and comments
- tree-sitter - a parser library that turns many languages into syntax trees

## Dependency Management

- lockfile - the file that pins every resolved dependency version
- Long-Term Support - a release line maintained for years, the one to pin
- major version bump - an update that may break the API, done as a change of its own
- migration guide - a release's notes on how to move code to a new major
- security advisory - a published vulnerability in a dependency, rated by severity
- semantic versioning - version numbers of major, minor and patch by kind of change
- SHA pinning - fixing a CI action to a full commit hash, never a moving tag

## Docs Site

- debounce - waiting for a burst of changes to settle before acting once
- file watcher - a process that reacts to changed files
- glob - a filename pattern, which can match more paths than meant
- hot reload - an open page updating in place when its source changes
- static site generator - a tool that builds a site from markdown files

## Mocking

- contract testing - checking a mock and the real system still agree on their interface
- service virtualization - a simulated backend that answers like the real one
- stub - a stand-in that returns canned answers
- test double - any stand-in for a real dependency, such as a stub, a fake or a mock

## Parallel Agents

- git worktree - a second working tree of one repository on its own branch
- merge conflict - two changes to the same lines that git cannot combine
- port allocation - each process on a port of its own, so servers never collide
- rebase - replaying a branch's commits on a newer base
- stash - git's shelf for uncommitted changes, which takes every edit in the tree

## Safe File Edits

- atomic write - writing to a temporary file and renaming it over the target
- clobber - overwriting an existing file by accident
- `noclobber` - a shell option that makes a redirect fail on an existing file
- read-modify-write - reading a whole file, changing it in memory, then writing it back
- snapshot - a copy of a file saved before a risky edit
- truncation - a file emptied when it is opened for writing

## Test Runs

- artifacts - traces, videos and reports a run leaves, kept on failure
- CPU contention - processes competing for cores, which slows and destabilizes runs
- flaky test - a case that passes and fails on the same code
- load average - the count of processes running or waiting, read to find free capacity
- reporter - the component that prints a run's results
- sharding - splitting a suite into parts that run at once
- worker - a process that runs a share of a suite's cases in parallel

## Unattended Machine

- daemon - a background process started at boot and restarted on a crash
- headless operation - a machine run with no one at it and no prompt that waits
- long-lived token - a credential that stays valid long enough to need no interactive login
- service manager - the system component that starts and supervises daemons, such as launchd
- terminal multiplexer - a tool such as tmux that keeps a session alive past its terminal

## Related

- [Craft Terms](../docs/craft-terms.md)
