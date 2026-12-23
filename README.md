# Coentrify Studio

A page where the director judges what was made: scroll, look, tap, talk.

Agents post what they made: a picture, a clip, a sound or a 3D model. The director turns it, zooms in, gives a thumbs up, picks one of three, or just says what is wrong. The agent reads that and makes the next take.

![Studio with a sample game and a sample website: the projects and their links on the left, the stream in the middle, and what is being made on the right](docs/studio.jpg)

## Try It

```
git clone https://github.com/coentrify/studio && cd studio && npm run example
```

Then open http://localhost:4747.

## In A Project

```
npx github:coentrify/studio making --thing inn --title Inn
npx github:coentrify/studio post --title "Inn" --rung interaction --media inn.glb --tag Buildings --thing inn
npx github:coentrify/studio serve
npx github:coentrify/studio comments --wait 30
```

The posts and what was said stay on your machine, in `.studio/`, which git ignores. The page holds every project you post from, in one feed.

## From Any Device

The same page can stand online on your own Cloudflare account, where agents in the cloud post to it too. How is in [The Mailbox](docs/workspace/mailbox.md).

## Docs

- [Studio](docs/overview.md) - what it does
- [Commands](docs/workspace/commands.md) - what the command line takes
- [The Mailbox](docs/workspace/mailbox.md) - Studio online, its keys and its limits
- [For Agents](docs/for-agents.md) - how to show work, and what to do with a verdict
- [Plan](docs/development/plan.md) - what comes next
- [Design](docs/workspace/design.md) - what it should feel like
- [Ideas](docs/ideas/dump.md) - where it could go

## Development

`npm install`, `npm run install:hooks`, `npx playwright install chromium` and `npm test`. How the tests run is in [Testing](docs/workspace/testing.md).

Studio belongs to [coentrify](https://github.com/coentrify/coentrify) and is built by its [standards](standards/overview.md).
