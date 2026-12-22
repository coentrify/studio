# Coentrify Studio

A page where the director judges what was made: scroll, look, tap, talk.

Agents post what they made: a picture, a clip, a sound or a 3D model. The director turns it, zooms in, gives a thumbs up, picks one of three, or just says what is wrong. The agent reads that and makes the next take.

![Studio with a sample game: the project on the left, and an inn to turn and judge](docs/studio.jpg)

## Try It

```
git clone https://github.com/coentrify/studio && cd studio && npm run example
```

Then open http://localhost:4747.

## In A Project

```
npx github:coentrify/studio post --title "Inn" --rung interaction --media inn.glb --tag Buildings --thing inn
npx github:coentrify/studio serve
npx github:coentrify/studio comments
```

The posts and what was said stay on your machine, in `.studio/`, which git ignores.

## Docs

- [Studio](docs/studio.md) - what it does
- [For Agents](docs/for-agents.md) - how to show work, and what to do with a verdict
- [Plan](docs/plan.md) - what comes next
- [Ideas](docs/ideas.md) - where it could go

## Tests

`npm install`, `npx playwright install chromium` and `npm test`.

Studio belongs to [coentrify](https://github.com/coentrify/coentrify).
