# Testing

How Studio is checked, and what runs when.

- Suites - what each one checks
- On A Commit - what the git hooks run
- Trying The Page - the port an agent uses

## Suites

- `npm run test:script` - the script: posts, comments, the served feed and the export
- `npm run test:page` - the page in Chromium, on the sample projects, with no network
- `npm run test:mailbox` - the online mailbox in Cloudflare's emulator, with a browser, and its setup against a stand-in, so nothing reaches Cloudflare. The stand-in answers what the real tool was seen to answer, exit codes included
- `npm run test:hygiene` - the repository itself: the fixed waits, the entry point and the checks a commit reaches
- `npm run lint` - the scripts and the tests
- `npm test` - all of them

A change to the page has a case in which an agent posts while the page is read.

A call that writes more than once has a case in which the store fails between the writes, and the next call finishes the work.

The page tests and the mailbox tests take about 30 seconds each in a cloud container, and the others a few seconds.

## On A Commit

- `npm run install:hooks` turns the git hooks on, once per clone. The session start hook of Claude Code runs it by itself.
- Before a commit, the docs checks read what is staged. A commit of code also runs the lint, the hygiene tests and the script tests, and the page tests and the mailbox tests where it touches what they check. All of them run side by side.
- The commit message is held to the form of [Commits](../../standards/commits/commits.md).

## Trying The Page

- Port 4747 stays free for the director.
- An agent serves the page on port 47519: `npm run example -- --port 47519`.
- The mailbox runs in the emulator on port 47520.
- A change to the page is looked at on a desktop and a phone after each part of it, before the next part is built.
