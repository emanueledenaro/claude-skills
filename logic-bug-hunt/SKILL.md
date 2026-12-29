---
name: logic-bug-hunt
description: "Hunting logic bugs in a module that shows no symptom yet: write the rules the code must keep, try to prove each one from the code, turn every claim that cannot be proven into an input and run it, then leave a test behind. Use before shipping or after rewriting code that handles money, dates, quotas, permissions, parsing, state machines, sync or retries, or when the person says 'cerca bug', 'controlla la logica di questo modulo', 'questo calcolo è giusto?', 'trova i casi limite', 'find bugs', 'is this logic correct', in any project. Not for a bug that already has a symptom (debugging), a pull request diff (`merge-gate`) or a security scan of a repository."
---

A logic bug breaks a rule of the program without crashing, so no tool reports it. The method follows two Anthropic studies: "Finding logic bugs without general-purpose bug oracles" (2026-12-02, https://www.anthropic.com/research/finding-logic-bugs) and "Finding bugs with Claude and property-based testing" (2026-01-14, https://www.anthropic.com/research/property-based-testing). In the first, plain code review with the right to run inputs, and informal proofs, beat fuzzing and symbolic execution, which found none of 21 known bugs unless told what to look for. So start simple. Lines marked **(added)** are defaults of this skill.

## 1. Choose the target

- One module or one flow at a time, chosen by what a mistake costs: money, permissions, lost data, a wrong number someone acts on.
- Read the code, its types, comments and docs, its tests and its callers. The callers show what everyone assumes.
- Work in a worktree or sandbox where inputs can be run, with test data, never against production **(added)**.
- Use a strong model (the verify row of `model-mix`): in the study small and older models found a fraction of what recent Opus models did.

## 2. Write the rules the code must keep

This is the hard part. Given the rule, the models in the study found nearly every bug; left to guess it, about half.

- One line per rule: what must always be true, and where it comes from: **stated** (doc, type, test, ticket, the person) or **inferred** (a name, a caller, common sense).
- Shapes worth trying **(added)**:

| Shape | Example |
| --- | --- |
| There and back | reading what was written gives the same thing |
| Nothing lost | the rows sum to the total, the parts rebuild the whole |
| Bounds | never negative, never over the limit, never outside the period |
| Twice is once | a retry or a double click changes nothing more |
| Checked is used | the value that was validated is the one used later, not read again |
| Every door is locked | each path to an action checks the permission, not only the usual one |
| Same units | both sides of a comparison use the same currency, time zone, width, rounding |

- Ask the person only for rules nobody can read in the code, all in one message: up to five inferred rules, each to confirm or correct. If they are away, go on and keep the "inferred" mark.

## 3. Try to prove each rule

For each rule write a short argument in plain words: the claim, the lines that make it true, and what it takes for granted. It does not have to be formal. It has to be complete enough that a gap shows.

- For every assumption ask who guarantees it. "The caller always sorts first" needs the line in each caller.
- Cover the ends: empty, one, many, zero, negative, the exact limit, the last day of the month, the second call, the call that failed halfway.
- A claim the code does not settle is a **suspect**.

## 4. Turn every suspect into an input and run it

- Write the input, what the rule says should happen, and what did happen. Only a run counts as evidence.
- Then doubt the result. Did the test catch its own error in a `try`? Is the rule real, or a guess about code that is odd on purpose? In the second study 56% of a sample of reports were valid bugs, and one well-argued report turned out to be intended behavior that only the maintainers could explain.
- A rule that holds is written down as holding, with the lines that prove it.

## 5. Report

One table, worst first: rule and its source, input, expected, actual, file and line, consequence for a user. Three groups, never mixed:

1. **Confirmed:** reproduced, and the rule is stated.
2. **To decide:** reproduced, but the rule is inferred. The person says whether it is a bug.
3. **Not reproduced:** a suspect with no failing input. Say what blocked the run.

Finding nothing is reported as "these rules were argued and these inputs were run", with both lists, not as "the module is correct". Leave out style remarks. Fix only when asked, or when the task already said so.

## 6. Leave something behind

- Each confirmed bug gets a test that fails on the old code and passes on the fix (`assertions-go-red`).
- A rule with a wide range of inputs gets a property test with the project's own library, or Hypothesis (Python) or fast-check (TypeScript): the tool generates the inputs and looks for one that breaks the rule. Keep the failing input as a fixed case too.
- Search the rest of the code for the same mistake (`merge-gate` section 10).
- Consider fuzzing or symbolic execution only after this, for a parser or a protocol that takes hostile input **(added)**.

## 7. More than one module

- When it matters, repeat the hunt in a fresh session and merge the lists: the study counted what three runs found together, so its numbers are not those of a single run.
- Many modules: `smart-ultracode` decides whether to fan out and `model-mix` whether the budget allows it. One agent per module, then a verifier that gets the rule and the input, not the reasoning.

## Done when

- [ ] Every rule has a source and ended as proven, broken or suspect.
- [ ] Every reported bug has an input that was run, with expected and actual.
- [ ] Inferred rules are marked and went to the person as questions, not as bugs.
- [ ] Each fixed bug has a test seen failing first, and the same mistake was searched elsewhere.
