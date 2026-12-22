# Work Ends With A Look Back: The Lesson

A lesson has one form, written by whoever did the work and judged by somebody who did not. The questions it answers are in [Work Ends With A Look Back](work-ends-with-a-look-back.md).

## Why

Whoever did the work knows what happened, and is the worst judge of what it proves. The easy cause gets the blame, or one bad day becomes a rule.

## The Form

```
## Sound Effects

- Written: 2026-12-22 14:05, by builder-2
- Score: 55
- Happened: three of three sounds turned down, "thin and metallic"
- Cause: nobody listened to a reference before the first try
- Question: what does a real one sound like?
- Ten higher: one sound picked with the director before the rest
- Change: docs/workspace/skills.md, sounds are found and never generated, each beside a real one
- Judged: kept: docs/workspace/skills.md, by conductor
```

- The heading is the kind of work, so the next one of the kind finds it.
- Happened holds what was seen: the director's words, a count, a failed run. An opinion is no evidence.
- Cause names what was missing, a step, a check, a reference or a rule, and never somebody's lack of care. The question is what would have caught it whoever had done the work.
- Question is the one that would have shown the cause before the first try. The change makes the system answer it ([The Question](work-ends-with-a-look-back-the-question.md)).
- Ten higher is one concrete thing that would have made the first try better.
- Change names the place the next agent reads, and what it should say there. Where nothing should change, the part reads `none:` and the reason.
- Something that went better than usual takes the same form.

## Writing It

- The writer runs the Lesson script, which asks for every part and refuses an empty one, a resolve to be more careful and a change with no place.
- A builder or a tester writes into its ticket's Done part, under `### Learned`. Work without a ticket goes into `docs/records/lessons.md`.
- The writer proposes the change, and does not make it.
- A lesson that states something wrong is corrected by its writer with `--correct`, until it is judged.

## Judging It

- The conductor judges what the other agents learned, within a day of the landing. The conductor's own lesson goes to a fresh agent that gets the lesson and the work, without the talk around it. The conductor records that agent's verdict under its name.
- The script refuses a judge who wrote the lesson, and in a ticket a verdict that names a commit, since The Done Part holds none.
- Is it true? The judge looks at what happened itself, and not at the lesson's account of it.
- Is it the cause? Would the change have made the first try right, or does the fault sit a step earlier ([Stuck Means An Earlier Step](stuck-means-an-earlier-step.md))?
- Does it stand already? A rule that was there and not followed needs a check or a better place, and never a second rule.
- Is it worth it? A slip that is rare and found quickly is dropped ([A Rule Or A Check](always-make-no-mistakes-a-rule-or-a-check.md#the-cost-of-a-rule)).
- A lesson is kept, with its change made the way `healing` in `coentrify.json` says, or dropped with a reason. The judge may keep the lesson and choose another change.

## Related

- [Work Ends With A Look Back](work-ends-with-a-look-back.md)
- [Healing Log](../records/healing-log.md)
