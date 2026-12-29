---
name: always-on-agents
description: "Architecture guide for always-on agents: agents that remember between sessions and act on their own (webhooks, schedules, follow-ups, background jobs). Use when designing, building, reviewing or debugging an agent that runs unattended, wakes on events or timers, keeps memory across runs, asks for approvals or messages the user first, also in Italian (agente always-on, agente proattivo, agente in background, agente che lavora da solo, assistente che mi scrive lui), in any project."
---

The architecture from Anthropic's article "Building always-on agents" (https://claude.com/resources/articles/building-always-on-agents), restated as working rules. The second half of section 4 comes from "Components of agent memory" (2026-11-06, https://www.anthropic.com/research/components-of-agent-memory). Lines marked **(added)** are engineering defaults the articles leave open: recommend them, and never present them as the articles' claims.

## 1. Mental model

- An always-on agent is stateful (keeps context across sessions) and proactive (acts with nobody watching). The agent loop inside is the ordinary one; the plumbing around it decides when the agent wakes, what survives between wake-ups and how its work reaches the user.
- It sleeps almost all the time and wakes for short **runs**. A run takes one or more events, does the work and saves what happened. A run lives in a **session**: the transcript of messages and tool calls.
- A run ends in one of three ways, and the design covers all three: a message to the user, silence because nothing is worth saying, or a deferred tool call that asks for permission or input.
- Keep the five pieces below separate. They have different lifecycles. Timers stored as future inbox rows, or task state kept only in the session, are the usual design mistakes.

## 2. Event inbox

A durable list of events, normally a relational table.

- **Handler** (usually an HTTP endpoint): writes each event as a new row and wakes the worker. It answers fast, because some webhook providers treat a slow answer as a failure. Light checks only.
- **Worker** (background service): on waking it reads the inbox first, because the inbox is the source of truth. It takes the pending events, starts a run, waits for the end, then marks them done.
- Every event has a status (at least pending and done). Deduplicate on the unique id the source gives.
- One active worker per inbox, or runs duplicate and overwrite each other. Start with one inbox per user; split only for real parallelism.
- Batch pending events: three quick messages become one run and one reply.
- An event that continues earlier work (a user reply, an approval answer) resumes that session. Any other event starts a new session.
- Events that arrive during a run: pick one policy on purpose. Hold for the next run, fold into the current run, or interrupt and restart.
- A worker that dies mid-run leaves the event pending, so a new worker retries it. Nothing marks an event done before the run has finished.
- Deeper verification of incoming content, prompt injection included, happens during the run.
- **(added)** A lease or advisory lock with an expiry enforces the single worker. An attempt counter with a cap and a dead-letter status stops a poisoned event from looping. Webhook signatures are verified in the handler. Tools with side effects are idempotent, because a retried run can repeat an action.

## 3. Timers

- **Follow-up**: a deadline the agent sets for itself ("check on Friday whether they answered"). It fires once and is marked done.
- **Schedule**: a recurring job on a known cadence (a daily digest). After each firing its due time moves to the next occurrence, so it stores the recurrence too.
- Timers live in their own durable store, apart from the inbox, so the inbox holds only events that are ready now.
- The **scheduler** polls the store at a fixed interval and never starts a run. For each due timer it updates the timer, appends an event to the inbox and wakes the worker, so batching and the single worker cover timers too. A durable execution engine can replace a scheduler built by hand.
- **(added)** Update the timer and insert the event in one transaction, or a crash between them loses the firing or fires it twice.

## 4. Memory

A store of its own: a directory of files on durable storage (database or object store), so it outlives any worker. The agent writes to it during runs. Save only what the agent cannot find again elsewhere; for a fact that lives in another system (an issue tracker), save a pointer.

```
memory/
  instructions.md   every run: standing instructions from the user
  index.md          every run: one line per file below
  reported.md       every run: what the user has already been told
  notes/            on demand: role, preferences, corrections
  progress/         on demand: one file per ongoing task
```

- Instructions get an always-loaded file because the user is not there to steer each run.
- Notes start as one file. Once it grows, split it into small files and load only the index.
- The reported log stops repeats. The alternative: the worker loads the last messages exchanged with the user.
- A progress file says what is done and what remains, so a new run resumes the task.
- **Dreaming**: a periodic review of past sessions that replaces outdated entries and finds patterns visible only across many runs. Run it as a schedule.

What makes the notes worth reading:

- **Say what memory is for, not what to write.** With current models "this folder keeps what you will need next time" works better than fixed rules: "record only failures" cost the strongest models much of their gain. Older or smaller models need two instructions: read the memory before answering, and test a theory before saving it.
- **A learned rule carries its proof.** Write the rule, how it is known and whether it is checked: `Refunds over 100 euro need approval. Checked 2026-11-04: refused by the API, run 812`. A guess is marked unconfirmed until a run settles it, because a later run trusts what it reads.
- **One writer per page.** Several agents on one shared table overwrote each other and kept 41 facts of 57. One agent per source, each on its own page and quoting exact terms (prices, dates, clauses), kept all 57.
- **Dreaming checks notes against the original transcripts**, not against other notes, so a wrong note is caught instead of polished. Keep the transcripts at least until the next dreaming run **(added)**. Start from the notes that change or are read most often.
- **The always-loaded layer stays small.** Dreaming moves detail down into files and leaves a link. A wrong line up there reaches every run.
- **Linked pages pay off** when answers combine several sources, together with search. For facts that sit in one document search is enough, and pages longer than their sources help nobody.

## 5. Permissions

A run has the user's access and nobody watches it. Each tool call can be allowed, blocked or paused for approval.

- **Credential proxy**: secrets never sit in the agent's environment. The agent sends requests without credentials and a proxy outside the sandbox attaches them, so a hijacked run has nothing to leak.
- **Automatic mode**: classifiers review high-risk actions and block the dangerous ones. This lowers the risk and does not remove it; the decisions that matter most still go to the user.
- **Deferred tool call**: the run ends with the session saved mid-call, the request is shown to the user (an interactive card, for example), the answer returns as an inbox event and a new run resumes the session with it. The worker handles other events meanwhile.

## 6. Outbox

- The agent works in the background: the user gets the outcome and a few details, never a live stream.
- Default: a `send` tool that delivers straight to the user. Enough for most agents.
- Formal outbox (a table of outgoing messages and a dispatcher that decides what to deliver): only to pace messages or to recover from delivery failures.
- Too many messages and the user mutes the agent; too few and they miss what mattered. Start quiet, earn attention over time, and set the balance with evals.

## 7. Context and cost

- Every run pays a fixed overhead: system prompt, tool definitions and the always-loaded memory files. Keep it lean and put it behind prompt caching.
- A new session holds the overhead and the triggering events. A resumed session also carries the earlier messages and tool calls, and grows.
- A session that is too long is compacted or replaced by a new one. Both lose detail, so whatever must survive is written to memory along the way.

## 8. Build order

Each step is usable alone.

1. Inbox table, handler and one worker per user, with status and dedup. Kill the worker mid-run to prove recovery.
2. The `send` tool and the silent finish.
3. Memory: instructions, index, reported log.
4. Timer store and scheduler feeding the inbox.
5. Permissions: credential proxy, then deferred approvals, then classifiers.
6. Compaction or session rotation, dreaming, evals on message volume.
7. Formal outbox and more inboxes only for a measured need.

## 9. Using this

- Map the request onto the five pieces first and name the ones this use case needs now. A daily digest needs timers, `send` and the reported log, and no formal outbox.
- The article is neutral on the stack: use what the project already runs. One Postgres database and a small worker cover inbox, timers and outbox.
- Look up current docs before relying on a product feature (Claude Code hooks and auto mode, the Messages API memory tool, MCP Apps, prompt caching, compaction), because they change.
- Tell the person which parts come from the articles and which are **(added)**.

## Done when

- Every wake-up source (webhook, timer, job result, user reply, approval answer) enters through the inbox.
- Two runs on one inbox cannot overlap, and a killed run is retried without repeating a side effect.
- Redelivered webhooks are deduplicated, the handler returns before slow work, and quick messages get one reply.
- Timers are stored apart from the inbox and the scheduler only enqueues.
- What must persist is in memory, with pointers for data other systems own.
- Learned rules say how they are known, each page has one writer, and dreaming compares notes with the transcripts.
- The agent sees no real credential, and outside content is checked for injected instructions during the run.
- A run can end silent, message volume is measured, and the fixed context is small and cached.
