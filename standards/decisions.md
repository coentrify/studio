# Decisions

Why the project follows coentrify the way it does. The state of every standard is in `coentrify.json`.

- Settings - how the project follows coentrify
- Modules - what was adopted, and why
- Left Out - what was not, and when to look again
- Tools - how the checks are wired
- Offered - what waits for the director's answer

## Settings

- Studio is a product of its own, built by coentrify's standards and always on its latest version, so `update` is `automatic`.
- The repository is public, so `visibility` is `public` and nothing private of the director's goes in it.
- Work goes to main with no pull request, and is pushed as it lands, so `push` is `automatic`.
- The work is tracked in the simple workflow, the recommendation for a small project.
- The changelog and the healing log are kept. The request log would publish every word the director says, so it is not kept.
- Healing is `automatic`, the recommendation.

## Modules

- Behavior, Docs and Security come with every project.
- Code, Scripts, Tests, E2E, Web and UI fit the stack: Node scripts, one page and its browser tests.
- Commits is adopted whole, No Attribution included.
- Of Architecture, Adopt, Configure, Override and Folder Concerns are adopted, since storage has one layer with two forms.
- Of Reporting, The Proof Ladder is adopted, since a post in Studio stands on one of its rungs.
- Of Tests, E2E, Tooling, UI and Web, the standards for games, component libraries, SCSS, mock layers and wikis are left out.

## Left Out

- Git, Keep Dependencies Current and a pipeline that runs the checks: look again when Studio goes on npm.
- User Test Files: look again when others than the director use Studio.
- AI: look again when a voice model joins the page.
- App-Shield, UI Components First, UI Component Design and UI Styleguide: the page is one file without a build. Look again when it is split into components.
- TypeScript: look again when the format is shared with code outside this repository.
- Per-Feature Overview Test: look again when a release needs a reel.
- A wiki: the docs are a few pages, and GitHub shows them.

## Tools

- The emulator of Cloudflare, wrangler, is a development dependency, so the mailbox is tested without an account.
- The git hooks stand in `.githooks/`, turned on by `npm run install:hooks`. A `prepare` script, as husky uses, would make npm install every development dependency for each project that runs Studio from GitHub.
- The checks run on the commit that reaches them, page tests included, since no pipeline runs them after.
- ESLint and commitlint hold the rules of Code, Scripts and Commits that code can check.

## Offered

- The Pipeline Stands Before It Is Needed, in Tooling, from 0.9.5: a small pipeline that runs the checks on a clean machine with each push.
- The Life Of A Branch, in Git, from 0.9.5: when each kind of branch goes, and when main is guarded.
