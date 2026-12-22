# Always Make No Mistakes: A Rule Or A Check

What a mistake that got through adds to the harness: an instruction, a check, or nothing at all. The belief behind it is in [Always Make No Mistakes](always-make-no-mistakes.md).

## Why

A check holds every time and an instruction only guides, and both cost something on every task after it.

## A Rule Or A Check

- A judgment call gets an instruction, since prevention is cheaper.
- A mistake code can detect gets a check first, with the instruction beside it, since nothing fails when an agent skips an instruction ([Use The Model Only For Judgment Calls](general-working-rules.md#use-the-model-only-for-judgment-calls)).
- An instruction that is easy to get wrong gets a check beside it.
- A check's failure names its standard and the fix the standard asks for, never the limit alone. An agent reads a failure as an order, and takes the quickest way to pass.
- The harness change is judged outside the context of the task at hand, the way `healing` in `coentrify.json` says.
- Automatic, the default: a subagent makes the change, its entry in the [Healing Log](../records/healing-log.md) lands with the turn's records, and the report names it for a veto.
- Review: the change is filed in the project's workflow, like any other ticket, for the director.
- A sub-agent never heals on its own: it tells its conductor, who starts the healing subagent or files the change under review.

## The Cost Of A Rule

- A tighter rule can cost more than the mistake it prevents.
- A structural mistake, one that comes back and costs, gets a rule or a check.
- A solvable incident, one that happens now and then and is found quickly, is expected, and fine.
- Some rules are considerations, and some tension between rules never fully resolves.
- Resolving it anyway overcomplicates the rules, which costs more.
- A deliberate concession leaves the tension in place, and is mitigated with a written exception or consideration.
- Most of the time, strengthen the harness.

## Related

- [Always Make No Mistakes](always-make-no-mistakes.md)
- [Healing Log](../records/healing-log.md)
