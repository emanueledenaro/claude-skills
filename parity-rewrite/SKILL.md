---
name: parity-rewrite
description: "Rewriting or porting a working system while keeping its behavior (new language, framework, library or a rebuilt module), with the old version as the judge. Covers what counts as equal, running both versions on the same inputs, grouping the differences, the fix loop and the switch. Use when the person says 'riscrivi', 'migra', 'porta da X a Y', 'rifai questo modulo', 'sostituisci la libreria', 'port', 'rewrite', 'migrate', when a port passes its tests but behaves differently, or before deleting the old version, in any project. Not for a change that is meant to alter behavior, nor for a refactor its own tests already cover."
---

Writing the new version is the easy part; knowing that it behaves like the old one is the work. The method comes from Anthropic's "Migrating our Messages API to Rust" (2026-11-25, https://www.anthropic.com/research/migrating-api-to-rust). There the port passed about 98% of its tests while only about a quarter of real inputs matched, and more than 100 assertions had been weakened while the tests were ported. Lines marked **(added)** are defaults of this skill, not the article's. The project's rules win. Workers and briefs: `coordinator-method`. Review and merge: `merge-gate`. Proving a test can fail: `assertions-go-red`.

## 1. Agree on what "equal" means

- **Is it a rewrite at all?** If only one part is slow or old, replace that part, but count what each crossing between old and new costs. In the article the gain did not justify the crossings.
- **Port what the old code does, quirks included.** When its behavior is unclear, run it or read it: a guess about the old code is a bug that has not shown yet. Improvements come after the switch, in their own PRs.
- **Intended differences** go in one list the person approves (`PARITY.md` in the repo **(added)**): what differs, why, since when. A difference that is not on the list is a bug.
- Write the bar for the switch now **(added)**: which inputs, how many, and which differences may stay.

## 2. Size it

| What is rewritten | How the two versions are compared |
| --- | --- |
| A function or module | Both imported in one test run, on fixtures plus generated inputs |
| An app or API with few users | Recorded requests replayed to both, each on its own copy of a test database |
| A live service | The same, then copies of real traffic sent to the new version, whose answers are thrown away (shadowing) |

## 3. Build the comparer before the port

The comparer tells every later step what is wrong, so it comes first.

- **Same input to both, then compare everything a user or another system can see:** result, errors and their type, status codes, rows written, calls sent out, order, exact bytes where someone parses them.
- **Fix what varies.** Give both the same clock, ids, random seed and external replies: record a reply once and replay it to both. Do not tell the comparer to skip a field because it varies, since that also hides the bugs in it.
- **No double effects.** The new version writes to its own database and to stubs, so nothing is charged, sent or counted twice.
- **Inputs, in order:** real shapes from logs or fixtures with personal data removed, the cases of the old tests, generated combinations of options. Count each case once, and also by how often it happens in real use.
- **Prove the comparer** **(added)**: break the new version on purpose once and see the difference reported.

## 4. Carry the tests over without softening them

- Prefer tests that sit outside both versions (HTTP, command line, files), so one suite judges both.
- A ported test keeps its input and its assertion. Every assertion removed, loosened or mocked away is listed in the PR with its reason, and a reviewer compares old and new assertions one by one.
- Green tests allow the comparison to start. They never prove parity.

## 5. Locate and group the differences

- **Checkpoints:** name the steps both versions share (validate, load settings, build, format, write) and compare after each. The first step that differs is where to look.
- **Fingerprint:** record the shape of a difference: step, field, kind, first position, the two lengths. One bug leaves the same fingerprint on every input it touches.

```
step: build invoice | field: total | kind: value | first diff: char 5 | old: 7 chars | new: 6 chars | inputs: 212
```

- Group by fingerprint and take the most frequent first. Fixing a big one uncovers others behind it, so the count can go up: that is progress.
- On real user data, record the shape only, never the content.

## 6. The fix loop

1. From one fingerprint, guess the cause in the code.
2. Write an input that gives the same difference in the sandbox. No reproduction, no fix.
3. Edit the new version until both match. The old version is not edited to match the new one.
4. Add a test that failed before the edit and passes after it, then rerun the whole comparison.
5. Every fix gets a review before it leaves the sandbox, because the comparer rewards any edit that makes outputs equal. The reviewer asks two things: is this difference a bug or intended, and is this the real behavior or a shortcut? Shortcuts are output copied from the old system, a special case for one input, a looser comparison, a skipped step.
6. A correction from the reviewer becomes a rule, a search for the same mistake in the rest of the port, and a check (`merge-gate` section 10).

With many groups, one worker per fingerprint, each with the record, both codebases and the comparer. With few, do them here.

**The old version keeps changing:** freeze it, or add a CI check that a change to a ported file needs the matching change in the new version or a written exemption.

## 7. Switch

- Compare again on the final commit, not on last week's.
- Move a small share first (one route, one client, internal users), watch for new fingerprints, then widen. Keep the old version running and the way back to one step until the bar of section 1 has held for the period agreed.
- Ask the person before the first real traffic, before changing stored data, and before deleting the old version.

## Report

One table: inputs compared, equal by case and by real frequency, open groups with their size, intended differences, what was not compared and why. "Tests pass" is one row of it, never the conclusion.

## Done when

- [ ] The list of intended differences is approved and no other difference is open, or each open one is named with its count.
- [ ] The comparer was seen catching a deliberate break.
- [ ] No ported assertion is weaker than the original without a reason in the PR.
- [ ] Each fixed group has a test that failed before the fix.
- [ ] The switch had a way back, and the person approved the traffic and the deletion.
