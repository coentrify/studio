# Testing

How Studio is checked, and what runs when.

- Suites - what each one checks
- On A Commit - what the git hooks run
- Trying The Page - the port an agent uses

## Suites

- `npm run test:script` - the script: posts, comments, the served feed and the export
- `npm run test:page` - the page in Chromium, on the sample game, with no network
- `npm run test:hygiene` - the repository itself: the fixed waits, the entry point and the checks a commit reaches
- `npm run lint` - the scripts and the tests
- `npm test` - all of them

The page tests take about 25 seconds in a cloud container, and the others a few seconds each.

## On A Commit

- `npm run install:hooks` turns the git hooks on, once per clone. The session start hook of Claude Code runs it by itself.
- Before a commit, the docs checks read what is staged. A commit of code also runs the lint, the hygiene tests and the script tests, and one that touches the page, the example or the dependencies runs the page tests too.
- The commit message is held to the form of [Commits](../../standards/commits/commits.md).

## Trying The Page

- Port 4747 stays free for the director.
- An agent serves the page on port 47519: `npm run example -- --port 47519`.
