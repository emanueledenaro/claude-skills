---
name: model-mix-grok-build
description: "Pick the model and reasoning effort for each piece of delegated work in Grok Build (Cursor), and check the budget before launching. Use before launching any subagent, workflow agent, review or cloud worker, before choosing a chat model, or when asked which model to use and what it costs. Covers Claude, GPT, Gemini, DeepSeek, Kimi, GLM, Muse and Fable, with per-million-token prices read from cursor.com/docs/models-and-pricing on 2026-12-01."
---

This is the Grok Build variant. In Grok Build there is no Claude plan and no weekly limit to pace: every third-party model bills from prepaid credit at API list price. The Claude Code variant, in `SKILL.md`, keeps its plan profiles and its weekly budget check; the model rows are shared between the two, the billing and the budget check are not.

Pick the model for each piece of delegated work from the table, then check the budget before launching. In Grok Build one pool of usage covers the whole account: the person's own chats, the editor agent, the TUI, Cloud Agents, Grok Bot and the Grok apps. It refreshes weekly.

## What is cheap and what is not

Two things decide the bill, not one.

1. **The model.** API list price per million tokens, read 2026-12-01 on `cursor.com/docs/models-and-pricing`. It is the proxy for how fast a request drains the weekly pool.
2. **The tokens.** A subagent resends its whole context every turn, and cache reads are cheap but never free. A cheap model on a huge context can cost more than a good model on a tight one. Keep reader prompts small: one area each, no whole-repo or long-log reads.

Grok and Composer are the only models inside the weekly pool. Everything else bills from prepaid credit at list price. The person does not want Grok, so every row below is a third-party model: every launch spends credit.

## The default mix

| Work | Model | Effort |
| --- | --- | --- |
| Implementing a ticket, a feature, a fix | `claude-sonnet-5-5` | high |
| Small mechanical ticket: one file, a text, a false alarm | `claude-haiku-5-5` | medium |
| Broad reading: exploring a codebase, fan-out readers | `gpt-5.6-luna` or `glm-5p3-flash` | medium |
| Security-critical work: consents, permissions, secrets, auth | `claude-opus-5-5` | high |
| Verify and judge: adversarial refuters, final review before merge | `claude-opus-5-5` | high |
| Long-context reading: a big document, a long diff, many files at once | `gemini-4-hydrogen` | medium |
| Coordination, merges, decisions with the person | the main session, its own model | |
| Mechanical checks: CI state, PR lists, log reads, usage reads | no model: shell or a read-only tool | |

Why these three Claude models and not others: Haiku 5.5 is the cheapest reliable reader, Sonnet 5.5 is the best price for real implementation work, Opus 5.5 is 2x Sonnet in and out and is the only one worth paying for when a mistake is expensive. Fable 5.2 costs 2x Opus and is off by default.

- **Name the model on every launch.** A subagent with no model inherits the parent session's model, so pin it or you pay the session's price on every child.
- **Effort levels:** `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`. Default set in `~/.grok/config.toml` as `[models] default_reasoning_effort`. The table uses `medium` and `high` only. `xhigh` and `max` have no measured cost row yet.
- **Subagent config:** per-type pins live in `[subagents.models]` in `config.toml`, for example `explore = "claude-haiku-5-5"`. Use them for the built-in `explore` and `plan` types, which otherwise inherit the parent.
- **Workflow script:** every agent of one stage gets the same model, effort, agent type, tools and working directory, so the shared prompt prefix is cached between them.
- **When work fits two rows, take the stronger model.** A small security fix is Opus high, not Haiku.

## Cheapest first

All prices per million tokens, input / output, in USD.

| Model | In | Out | Note |
| --- | --- | --- | --- |
| `claude-haiku-5-5` | 0.10 | 0.50 | 5x cheaper in and out above 100k input tokens |
| `glm-5p3-flash` | 0.15 | 0.50 | cheapest of all, weaker on reasoning |
| `gpt-5.6-luna` | 0.20 | 1.20 | small GPT, agentic tools |
| `gpt-5.4-nano` | 0.20 | 1.25 | smallest GPT-5.4 |
| `deepseek-v41-flash-1017` | 0.30 | 1.20 | the assistant's own model, no thinking |
| `gemini-3.8-flash` | 0.75 | 3.75 | |
| `kimi-k2.7-code` | 0.95 | 4.00 | code-focused |
| `glm-5p3` | 1.40 | 4.40 | |
| `gemini-4-hydrogen` | 1.50 | 7.50 | 1M context, flat price |
| `gpt-5.6-terra` | 2.00 | 12.00 | mid GPT-5.6 |
| `claude-sonnet-5-5` | 2.00 | 10.00 | the default worker |
| `gemini-4-argon` | 2.00 | 10.00 | |
| `gpt-5.5` | 5.00 | 30.00 | old top GPT, expensive now |
| `gemini-4-neon` | 3.00 | 15.00 | top Gemini |
| `kimi-k3` | 3.00 | 15.00 | |
| `gpt-5.6-sol` | 4.00 | 20.00 | top GPT-5.6 |
| `claude-opus-5-5` | 4.00 | 20.00 | the reviewer |
| `muse-wonder-1.0` | 4.00 | 20.00 | |
| `gemini-4-carbon` | 4.00 | 20.00 | doubled on 2026-12-01, the intro price ended |
| `claude-fable-5-2` | 8.00 | 40.00 | off by default |

## Rules for specific models

**Claude Haiku 5.5** (`claude-haiku-5-5`):

- The one reader. Never on a feature, a fix, a security row or a review.
- The price steps up 5x once a prompt passes 100k tokens. A subagent grows its context every turn, so keep each one to a single area. Work that needs more goes to Sonnet or Hydrogen.

**Claude Sonnet 5.5** (`claude-sonnet-5-5`):

- The default for implementation. 2x cheaper than Opus in and out, and right for most tickets.
- Up to 1M tokens of context at the same price, no long-context surcharge.

**Claude Opus 5.5** (`claude-opus-5-5`):

- Security rows and the final review before merge. Also the review of the first Haiku ticket in a project.
- If an Opus ticket is small, Opus still wins: a bad security decision costs more than the tokens.

**Gemini 4 Hydrogen** (`gemini-4-hydrogen`):

- The long-context reader. 1M tokens flat at $1.50/$7.50, cheaper than Sonnet for a big read.
- Weaker on careful code edits. Read with it, do not implement with it.

**GPT-5.6 Terra** (`gpt-5.6-terra`):

- The GPT-route compromise when Claude is unavailable or the person asks for GPT. $2/$12, between Luna and Sol.

**Fable 5.2** (`claude-fable-5-2`):

- Off by default. Two times Opus on price.
- Only three uses: a product decision the person explicitly delegated; the last review of a security-critical or sign-in diff; a style frame the person asked for as a second opinion. Never as a coordinator's standing model, never in a loop or an overnight wake.

**Never on Grok or Composer** unless the person asks. They are the only included models, so they are also the only ones that do not spend credit, but the person does not want Grok and Composer is weaker than Sonnet 5.5 for code.

## Budget check

Run it in the main session before anything that starts delegated work: a workflow, more than one subagent, a delegated review, or a message that gives a worker new work. Run it again between phases.

- **Third-party models bill from prepaid credit, from the first request.** Free and Plus have no access at all. Premium, Super and Ultra pay list price. If credit is empty, the launch fails.
- **The weekly pool covers Grok and Composer only.** It does not pay for any model in the tables above.
- **Read the actual numbers before a big run:** `grok.com/dashboard/billing` for the credit balance and the monthly additional-usage cap, and `grok.com/dashboard` for the weekly pool when a Cursor or Composer model is in play. There is no read-only tool for this inside a session, so ask the person for a screenshot or a number when a run is large.
- **A monthly cap limits paid usage regardless of the credit balance.** Check it before a wide fan-out: a run that hits the cap in the middle of a stage fails that stage and everything after it.

Colors, from the credit balance and the cap:

- **Green:** credit above five times the expected cost of the run, and the weekly pool (if used) under the reserve. Launch at the plan's width. Default width: 8 agents per workflow run, 1 parallel cloud worker, on Premium and up.
- **Yellow:** credit between one and five times the run. Halve the width, do the cheap stages first (Haiku and Hydrogen reads), and tell the person the estimate before the expensive stages.
- **Red:** credit under the expected run, or the monthly cap within reach, or no reading available for a run over $5. Start nothing new. Finish open work: a fix message to a running worker, a final review in the main session, merging what is green. Tell the person once.

How to estimate a run: a Sonnet high agent costs about $0.02 per 1k output tokens and $0.002 per 1k input tokens. A single review agent on a 50k-token diff with 4k output is roughly $0.18. Eight of those, with two rounds, is about $3. Read the balance before and after the first run on a new project and keep one line per project:

```
run cost: 2026-12-01 · 6 Haiku readers + 2 Sonnet high + 2 Opus high agents on a 50k diff = ~$4.20, 1.4M tokens
```

Project only from notes taken with the same model mix: a Haiku-reader run does not project a Sonnet-reader run.

Full prices for every model, the plan table and the sources are in `budget.grok-build.md` next to this file.

## The main session's own model

The person uses this assistant for chats. The default model in `~/.grok/config.toml` is `deepseek-v41-flash-1017` with effort `none`: the cheapest working setup, at $0.30/$1.20. Keep it for small work and quick fixes.

Suggest a switch when the work changes shape:

- **Big refactor, many files, careful reasoning:** `claude-sonnet-5-5` with `high`. About 7x the input cost of the current default, and it gets the design right more often.
- **A single hard bug that resists two attempts:** `claude-opus-5-5`. Switch for the one turn, then switch back.
- **A large document or a long log to read:** `gemini-4-hydrogen`. 1M tokens flat.
- **Small fixes, shell work, desktop chores, short questions:** leave the default.

Switch with `/model <id>` and set effort in the same change. The model switch rereads the whole context once, so do it at a natural break, not repeatedly.
