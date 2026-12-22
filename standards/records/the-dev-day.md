# The DEV Day

Every dated record carries the DEV day: the count of days with a commit, read from git, since the first day an agent worked on the project.

## Why

A record names where it stands in the project's life, and a session past midnight stays on the day it started.

## How To Apply

- The DEV day counts the days with a commit, read from git, since the first day an agent worked on the project. Earlier days count as proof of concept (POC) days.
- The day turns at 04:00 local time, its date included: a request at 00:30 goes on the page of the day before.
- Every dated record carries the DEV day: the request log, the activity log, the playtests, the user tests and the changelog.
- A project that counted its days before it adopted coentrify goes on with its own count: the title of its newest log page carries the day as `DEV day <number>`, and Log Append counts on from there.
- A project that keeps any dated record adopts this standard with it.
- The request log's page and its DEV day are picked by code, never by hand, through Log Append, a base script in the tools.

## Related

- [Changelog Per Version](changelog-per-version.md)
