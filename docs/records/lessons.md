# Lessons

## Coentrify Setup

- Written: 2026-12-22 01:41, by setup-session
- Score: 85
- Happened: every suite and all 13 planted faults came out as expected, and the new commit gate refused two commits of the session that wired it
- Cause: the shape a commit takes, alone or behind &&, was not looked up in Gate Commits On Exit Codes before the first commit
- Ten higher: the first commit written in the one shape the gate passes
- Change: none: the gate refused both at once and its message names the shape
- Judged: dropped: the commit gate already refuses both shapes, and the slip was rare and caught at once, by lesson-judge
