# Model mix in Grok Build (Cursor)

Companion to `SKILL.md` when the session runs in Grok Build (Cursor). Full plan tiers, all 34 third-party prices and sources (read 2026-12-01) live in `grok-build-pricing.md` next to this file.

Grok Build is sold under The X Subscription. Its weekly usage pool covers only Grok (`grok-4.7`, `grok-4.6`, `grok-4.5`) and `composer-2.5`. Every third-party model (Claude, Gemini, GPT, DeepSeek, Kimi, GLM, Muse) bills from prepaid credit at API list price from the first request on Premium, Super and Ultra (Free and Plus have no third-party access). The owner does not want Grok models, and Composer is weaker than Sonnet 5.5 for code, so every delegated row below spends prepaid credit.

## Models

| Work | Model | Effort | Price ($/1M in / out) |
| --- | --- | --- | --- |
| Everyday chat, shell, desktop chores, short questions | `deepseek-v41-flash-1017` | none | 0.30 / 1.20 |
| Small mechanical ticket: one file, a text, a false alarm | `claude-haiku-5-5` | medium | 0.10 / 0.50 |
| Broad reading under 100K tokens: exploring a codebase, fan-out readers | `claude-haiku-5-5` | medium | 0.10 / 0.50 |
| Medium code, decent output at low cost | `kimi-k2.7-code` or `gemini-3.8-flash` | medium | 0.95 / 4.00 or 0.75 / 3.75 |
| Long-context reading (>100K up to 1M tokens): large docs, long diffs, whole areas | `gemini-4-hydrogen` | medium | 1.50 / 7.50 |
| Implementing a ticket, a feature, a fix | `claude-sonnet-5-5` | high | 2 / 10 |
| Security-critical work: consents, permissions, secrets, auth, sandboxing | `claude-opus-5-5` | high | 4 / 20 |
| Verify and judge: adversarial refuters, scoring panels, final review before merge | `claude-opus-5-5` | high | 4 / 20 |
| Coordination: planning, decisions with the person, merges | the main session | | |
| Mechanical checks: CI state, PR lists, log reads | no model: shell or read-only tool | | |

The cheap-first order, by out price: `claude-haiku-5-5` and `glm-5p3-flash` (0.50), `deepseek-v41-flash-1017` and `gpt-5.6-luna` (1.20), `gemini-3.8-flash` (3.75), `kimi-k2.7-code` (4.00), `gemini-4-hydrogen` (7.50), `claude-sonnet-5-5` (10), `claude-opus-5-5` (20). Avoid `claude-opus-5-5` outside security and review, `gemini-4-carbon` (20 since 2026-12-01), `gpt-5.5` (30) and `claude-fable-5-2` (40).

How to apply it:

- **Always name the model.** Unpinned subagents inherit the parent session's model.
- **Subagent calls (`Task` / `spawn_subagent`):** pick the matching entry from this session's available subagent model list (when that list appends an effort suffix such as `-high`, use that exact slug).
- **Workflow scripts (`host.agent`):** give every agent of one stage the same model, effort, tools and working directory so the shared prompt prefix hits cache.
- **When work fits two rows, take the stronger model and higher effort.** A small security fix is still Opus high.

## The config

This is the owner's accepted configuration for `~/.grok/config.toml`: cheap by default, Opus only when launched by hand.

```toml
[models]
default = "deepseek-v41-flash-1017"
default_reasoning_effort = "none"

[subagents.models]
explore = "claude-haiku-5-5"
plan = "claude-sonnet-5-5"
```

- **The chat stays on DeepSeek.** $0.30/$1.20 with effort `none` is the cheapest working session, and its cache read is $0.006 per million.
- **`explore` is pinned to Haiku**, the cheapest reader. `plan` is pinned to Sonnet, because a plan built on a weak model costs more later.
- **Opus is not pinned.** A pin would launch Opus on every plan and every review without asking; the person launches it when the work is security or the final review. Name `claude-opus-5-5` on that call.
- **Effort values** are `none`, `minimal`, `low`, `medium`, `high`, `xhigh` and `max`. The config above uses two: `none` for the chat, and the per-call values in the table.

The cost does not fall below this by itself: every model in the table above is outside the weekly pool, so it bills prepaid credit or the plan's other-models pool. The pool holds only Grok and Composer, and the mix leaves both out.

## Model rules

- **DeepSeek V4.1 Flash (`deepseek-v41-flash-1017`):** the default chat model. Cheapest frontier-tier price on the list ($0.30/$1.20, $0.006 cache read) and fast. Good on ordinary code, weaker on long or delicate reasoning: move that turn to Sonnet with `/model`.
- **Haiku 5.5 (`claude-haiku-5-5`):** cheapest reliable reader ($0.10/$0.50, $0.01 cache read) while input stays under 100K tokens. Above 100K input tokens the price jumps 5x ($0.50/$2.50, $0.05 cache read), and subagents resend context every turn: keep each reader on one area, and send reads over 100K tokens to `gemini-4-hydrogen` or `claude-sonnet-5-5`. Never use Haiku for features, non-trivial fixes, security or reviews. The first Haiku ticket in a project gets an Opus diff review before merge. Never pin Haiku 4.5 (`claude-haiku-4-5-20251001`).
- **Sonnet 5.5 (`claude-sonnet-5-5`):** default implementation worker. 1M context at flat rates ($2/$10, $0.10 cache read).
- **Opus 5.5 (`claude-opus-5-5`):** security and verify/judge. 2x Sonnet ($4/$20, $0.20 cache read), 1M context at flat rates.
- **Gemini 4 Hydrogen (`gemini-4-hydrogen`):** 1M context flat ($1.50/$7.50, $0.075 cache read), cheaper than Sonnet for large reads. Read with it; keep code edits on Sonnet or Opus.
- **Fallbacks and cheap alternatives:** `kimi-k2.7-code` ($0.95/$4.00) and `gemini-3.8-flash` ($0.75/$3.75) for medium code; `gpt-5.6-terra` ($2/$12) when Claude is unavailable or GPT is requested; `glm-5p3-flash` ($0.15/$0.50) or `gpt-5.6-luna` ($0.20/$1.20) for cheap non-Claude reads. Avoid `gemini-4-carbon` ($4/$20 since 2026-12-01, same price as Opus 5.5) and `gpt-5.5` ($5/$30).
- **Fable 5.2 (`claude-fable-5-2`):** off by default ($8/$40, 2x Opus). Same three uses as in `SKILL.md` only (explicitly delegated product decision, one pre-PR UI screenshot review when delegated, final review of a security-critical or sign-in diff), as a short foreground call on a green budget.
- **Grok and Composer:** excluded unless the person explicitly asks, even though they are the only models in the weekly pool.

## Main session model

The default in `~/.grok/config.toml` is `deepseek-v41-flash-1017` with `default_reasoning_effort = "none"`. Keep it for quick questions, shell tasks and small fixes. Switching models invalidates the prompt cache, so the next turn rereads the full conversation uncached: switch at a natural break.

Switch up only when the work changes shape:

- Multi-file refactor or careful design: `claude-sonnet-5-5` at high effort.
- A hard bug resisting two attempts, or security work: `claude-opus-5-5` at high effort, then switch back.
- Reading a large document or log (>100K tokens): `gemini-4-hydrogen`.
- Medium code where Sonnet is more than the task deserves: `kimi-k2.7-code` or `gemini-3.8-flash`.

## Budget check

Run it in the main session before launching delegated work (a workflow, more than one subagent, a review, or new worker tasks) and between workflow phases.

- **No read-only tool exposes prepaid credit inside a session.** Before any run estimated over ~$5, ask the person for the credit balance and monthly additional-usage cap shown at `grok.com/dashboard/billing`.
- **The monthly cap stops runs even when credit remains.** Check it before a wide fan-out so a stage does not abort mid-run.
- **Individual plans pay no Cursor Token Rate.** Teams and Enterprise add $0.25/M tokens on third-party models whose cache-read price is $0.10/M or higher (`grok-build-pricing.md`).
- **Keep Haiku readers under 100K tokens.** That single rule saves the most: past 100K the Haiku price jumps 5x, and every turn of a subagent re-sends its context.
- **Open a fresh chat when the topic changes.** A long history is resent every turn, so its cache misses cost more than a new conversation.

Colors:

- **Green:** prepaid credit is more than 5x the estimated run cost and clear of the monthly cap. Default width: up to 8 agents per workflow run, 1 parallel cloud worker (Premium and above).
- **Yellow:** credit is between 1x and 5x the estimated run cost. Halve width (4 agents), run cheap reading stages first (Haiku, Luna, DeepSeek), and share the estimate before starting Sonnet or Opus stages.
- **Red:** credit is below the estimated run cost, the monthly cap is within reach, or no balance reading is available for a run over $5. Start nothing new. Finishing open work continues (a fix on an open PR, a final review in the main session, merging what is green). Tell the person once.

Rough uncached cost of one 100K-input / 4K-output turn: ~$0.035 on DeepSeek, ~$0.012 on Haiku 5.5 (under 100K), ~$0.18 on Hydrogen, ~$0.24 on Sonnet 5.5, ~$0.48 on Opus 5.5. Haiku costs about 40 times less than Opus on the same turn. Cache reads cut repeated turns by roughly 90 to 95%. Record one measured line per project after the first real run:

```
run cost: YYYY-MM-DD Grok Build · <agents and models> = ~$X.XX (<tokens>)
```
