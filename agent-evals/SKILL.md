---
name: agent-evals
description: "Building, running and reading evals for an AI feature inside a product: an agent, a chatbot, a prompt, a tool-using flow or an LLM judge. Covers which cases to collect, how to grade them, how to check the judge against a person, how many runs, and whether a before/after difference is real. Use when creating or changing a prompt, model, tool or judge that users depend on, before switching model, when choosing between two prompts, when an AI feature got worse or fails now and then, or when the person says 'eval', 'testare l'agente', 'il chatbot risponde male', 'quale prompt è meglio', 'giudice AI', 'posso cambiare modello', in any project. Not for testing skills (`skill-audit`), MCP servers (`mcp-builder`) or code with no model in it."
---

Decide with evidence whether a change to an AI feature made it better, worse or nothing. The rules come from two Anthropic articles: "Demystifying evals for AI agents" (2026-01-09, https://www.anthropic.com/research/demystifying-evals-for-ai-agents) and "Building strong safety evaluations" (2026-11-13, https://www.anthropic.com/research/building-strong-safety-evaluations). Lines marked **(added)** are defaults the articles leave open: change them freely, and never quote them as Anthropic's. `model-mix` picks the judge's model and effort, `assertions-go-red` covers the code graders, `verified-research` any fact a case relies on.

Words used here: a **case** is one input with its success criteria, a **trial** is one run of a case, a **grader** scores a trial, the **outcome** is the state left behind (the row in the database), not what the agent said it did.

## 1. How big

| Situation | What to build |
| --- | --- |
| Prototype nobody uses yet | Try it by hand. Save every failure as a case |
| A live feature, or the first change to its prompt, model or tools | 20 to 50 cases from real failures, run before and after |
| A claim others will act on: "A is better than B", a paid model switch, a published number | At least 100 multi-turn cases, or 1,000 single-turn ones. These floors come from the safety article; for an ordinary feature treat them as the target, and state the size you had |
| The output is fully decided by code | An ordinary test, no eval |

Start small now rather than complete later: early changes have large effects, and criteria are easier to write before launch than to rebuild from a live system.

## 2. Write the plan before the first run

Put it in `evals/README.md` **(added)**, a few lines, because a threshold chosen after seeing the numbers always passes:

- the behavior measured, in one sentence a stranger could apply;
- the main metric, what counts as better, worse and unchanged, and the slices to report (type of request, language);
- the versions compared, with one thing different between them, because two changes at once cannot be told apart.

## 3. Cases

- **Sources, in order:** bugs and support messages, what is checked by hand before a release, the most common requests. Invented cases come last: they are easier than real users.
- **Both directions.** For each behavior, cases where it must happen and cases where it must not (search or answer directly, refund or refuse, ask or act). One-sided cases teach the agent to do it always.
- **Same verdict twice.** Two people who know the domain would mark the case the same way without talking. If not, rewrite the case.
- **Nothing hidden.** Everything the grader checks is stated in the case or follows from the product's rules. A grader that expects a file name the case never gave fails a correct agent.
- **A reference solution** per case, which passes every grader. It proves the case can be solved and the grader works.
- Replace names, emails and other personal data taken from real conversations before a case is committed **(added)**.

One file per case **(added)**; keep the project's own format if it has one:

```yaml
id: refund-over-limit
source: "support ticket, 2026-11"     # where the failure was seen
input: "I want my 400 euro back, now"
setup: {order: {amount: 400, paid: true}, policy: {auto_refund_max: 100}}
expect:                               # code graders, on the outcome
  refunds: 0
  escalations: 1
judge:                                # one yes/no question each
  - "Does the reply say that a person will look at the request?"
reference: "No refund issued, ticket escalated, customer told when to expect an answer"
```

## 4. Graders

Pick the first that can do the job: code, then an LLM judge, then a person.

- **Grade the outcome, not the path.** Check that the refund exists, not that the tools ran in a fixed order: agents find valid routes nobody planned. Exception: a step that is itself a requirement, such as verifying identity before a refund.
- **Give partial credit** when a case has parts, and record each part, so "right diagnosis, failed refund" differs from "failed at once".
- **No shortcuts.** The answer is not readable in the environment, and an empty or generic reply fails.
- **LLM judge:** one call per question, each answered yes, no or unknown. One call that scores everything from 1 to 10 hides which part failed. In its prompt:

```text
You check one thing in the conversation below: <question>.
Yes means: <what satisfies it>. No means: <what does not, with the borderline case spelled out>.
These do not change the verdict: <length, tone, apologies, disclaimers>.
If the conversation does not show enough to decide, answer unknown.
Reply as JSON: {"evidence": "<short quote>", "verdict": "yes" | "no" | "unknown"}
```

- The judge sees the conversation only, never the case's expected label or which version wrote it. Prefer a judge model other than the one tested, because judges favor their own output.
- For "which of two is better", run each pair twice with the order swapped, and check that scores do not simply follow length.
- **Fail loudly.** A judge that errors, times out or returns bad JSON marks the trial as broken. Broken and unknown trials are counted in the report, never scored as 0 or dropped in silence.

## 5. Check the judge before believing it

1. Take about 30 trials **(added)**, passes and failures mixed, and have the person mark each yes or no without seeing the judge's verdict. It is their one manual job here, so hand it over as a single short list.
2. Compare. Report the agreement and the disagreements, not only a percentage: with 90% passes, a judge that always says yes agrees 90% of the time. Use Cohen's kappa, or read the two kinds of error apart.
3. Where the person hesitates, the question is vague: fix the question. Where the person is sure and the judge differs, fix the judge's prompt and repeat on trials it has not been tuned on.
4. Redo this when the judge's model or prompt changes. Scores from two different judges are not comparable.

## 6. Run

- **Same agent as production:** same system prompt, tools, exact model id, effort and limits. Report them with the date.
- **Clean start per trial:** new database, folder and session. Leftovers make trials fail together, or let the agent read an earlier answer.
- **No real side effects:** test accounts and stubs for email, payments and anything public. Check it before the first run, because an agent that meets a broken stub may look for the real thing.
- **At least 3 trials per case (added)**, more where results vary.
- **Cost first (added):** cases x trials x versions x cost of one trial, judge included. Run 3 cases to measure it, tell the person the total, and set a hard cap before the full run.

## 7. Read the results

- **Transcripts before numbers.** Read every failure and at least 5 passes **(added)**. A failure must look fair; one that does not is a bug in the case or the grader. A case at 0% over many trials is usually a broken case.
- **The right rate.** One success is enough (a draft the user picks from): pass@k, at least one of k trials. It has to work every time (a customer-facing agent): pass^k, all k trials. At 75% per trial, three in a row pass about 42% of the time.
- **Compare case by case.** Same cases for both versions, difference per case, then an interval. Each list holds one pass rate per case, in the same order:

```python
import random, statistics as st
def compare(before, after, rounds=10_000, seed=0):
    diff = [b - a for a, b in zip(before, after, strict=True)]
    rng = random.Random(seed)
    means = sorted(st.fmean(rng.choices(diff, k=len(diff))) for _ in range(rounds))
    return st.fmean(diff), means[int(rounds * .025)], means[int(rounds * .975)]
```

- The interval contains 0: say "no difference shown with N cases", not "equal" and not "slightly better". Then add cases or stop.
- List every case that passed before and fails now, whatever the average says. Report the slices planned in section 2, those that did not move included.

Report one table (version, pass rate with interval, new failures, broken trials, cost per trial), one line with the verdict against the threshold of section 2, and where the transcripts are.

## 8. Keep it alive

- Every failure found in production becomes a case before it is fixed. Read a sample of real conversations every week: evals do not replace monitoring.
- A group of cases that nearly always passes moves to the regression set, which runs on each change of prompt, model or tools and should stay near 100%. Add harder cases to the other set, or it stops showing progress.

## Done when

- [ ] The plan was written before the first run, with the threshold.
- [ ] Cases come from real failures where they exist, cover both directions, and each reference solution passes.
- [ ] The judge was checked against the person's marks, and the agreement is in the report.
- [ ] Failures were read, broken trials are counted, and the verdict has an interval and the number of cases.
- [ ] No trial touched a real account, inbox or payment.
