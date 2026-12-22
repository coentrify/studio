# Agents

Coentrify Studio, a page where the director judges what was made. The product is described in [Studio](docs/overview.md).

- The project follows coentrify. Read the index of the standards, [standards/overview.md](standards/overview.md), and every Core Rule in it before anything else, and again after a compaction. What a director can ask for is in `node_modules/coentrify/src/commands.md`.
- The work is tracked in the lists of `docs/development/`, by [The Simple Workflow](standards/simple-workflow/the-simple-workflow.md).
- Without `node_modules`, run `npm install` first. Without the session start hook of Claude Code, run `npm run hooks:session-start` at the start of a session, which turns the git hooks on and names the session.
- The repository is public. Nothing private of the director's goes in it: no quote, no name of another project, no personal detail.
- The greeting shows once per new coentrify version, at the top of the first closing reply in the main checkout once the project reaches it, exactly as it stands here:

```
coentrify
Humans direct. Systems check. Agents work.
```
