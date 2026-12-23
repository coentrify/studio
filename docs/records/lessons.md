# Lessons

## Coentrify Setup

- Written: 2026-12-22 01:41, by setup-session
- Score: 85
- Happened: every suite and all 13 planted faults came out as expected, and the new commit gate refused two commits of the session that wired it
- Cause: the shape a commit takes, alone or behind &&, was not looked up in Gate Commits On Exit Codes before the first commit
- Ten higher: the first commit written in the one shape the gate passes
- Change: none: the gate refused both at once and its message names the shape
- Judged: dropped: the commit gate already refuses both shapes, and the slip was rare and caught at once, by lesson-judge

## Mailbox And Feed

- Written: 2026-12-22 02:05, by studio-session
- Score: 78
- Happened: all tests of the setup passed against a stand-in for wrangler, while the real wrangler whoami exits 0 with nobody signed in, so the setup would have gone on. The sign-in passed by plain requests and failed in a browser
- Cause: the stand-in was written from an assumption about the exit code, before the real tool was run
- Ten higher: each answer of the stand-in taken from one run of the real tool first
- Change: docs/workspace/testing.md, a stand-in answers what the real tool was seen to answer
- Judged: open

## Review Fixes

- Written: 2026-12-22 02:17, by studio-session
- Score: 82
- Happened: a fresh agent found 8 faults that 41 passing tests did not, and the fix of one of them brought a ninth, a clean that failed halfway and left files behind
- Cause: no case let a store fail in the middle of a removal, so only the way that works was checked
- Ten higher: a case with a failing store written before the removal was changed
- Change: docs/workspace/testing.md, a call that writes more than once has a case that fails between the writes
- Judged: open

## Main Screen

- Written: 2026-12-22 22:52, by studio-session
- Score: 60
- Happened: a feed of all projects was built and polished, and the director then named a feeling it does not carry, an overview of the whole mission. The vibe the agent had guessed was turned around
- Cause: the feeling Studio goes for was never asked before its main screen was built
- Question: what should it feel like to open Studio in the middle of a busy day?
- Ten higher: the vibe confirmed and concepts shown before the feed was built
- Change: docs/workspace/design.md, the vibe stands there and every new screen is held against it before it is drawn
- Judged: open

## Concept Rounds

- Written: 2026-12-22 22:55, by studio-session
- Score: 85
- Happened: the second round took one message from the director, who picked and named what was missing, a stream and links to the tools of a project. The rating had put another concept first, 80 to 72
- Cause: no concept of the first round showed the links of a project, and the rating had no taste of the director's to go by
- Question: what else does the director open in a day beside this screen?
- Ten higher: the wikis and tools the director opens drawn into the first round
- Change: docs/design/taste.md, links at the side and quick feedback stand there for the next round
- Judged: open

## Stream

- Written: 2026-12-23 00:07, by studio-session
- Score: 80
- Happened: the stream was built from the picked drawing in one go, and a look at the first capture found four faults no test held: a message hidden behind the right side, missing color dots, dim titles and a wrapped row on the phone
- Cause: the captures were taken only after the whole page was changed
- Question: does each part of the page show at both sizes before the next part is built?
- Ten higher: a capture on desktop and phone after each of the three columns
- Change: docs/workspace/testing.md, a page change is looked at on desktop and phone part by part
- Judged: open

## Stream Review

- Written: 2026-12-23 00:16, by studio-session
- Score: 78
- Happened: a fresh agent found 8 faults in the stream after 47 passing tests, 5 of them while an agent posted as the page was read, and all were fixed in one round
- Cause: every case drove a page nobody else posted to
- Question: what happens to the thing on the screen when an agent posts right now?
- Ten higher: one case with an agent posting during reading, written before the stream was built
- Change: docs/workspace/testing.md, a page change has a case in which an agent posts while the page is read
- Judged: open
