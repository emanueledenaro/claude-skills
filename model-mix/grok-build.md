# Model mix in Grok Build (Cursor)

Companion to `SKILL.md` when the session runs in Grok Build (Cursor). Full plan tiers, all 34 third-party prices and sources (read 2026-12-01) live in `grok-build-pricing.md` next to this file.

Grok Build is sold under The X Subscription. Its weekly usage pool covers only Grok (`grok-4.7`, `grok-4.6`, `grok-4.5`) and `composer-2.5`. Every third-party model (Claude, Gemini, GPT, DeepSeek, Kimi, GLM, Muse) bills from prepaid credit at API list price from the first request on Premium, Super and Ultra (Free and Plus have no third-party access). The owner does not want Grok models, and Composer is weaker than Sonnet 5.5 for code, so every delegated row below spends prepaid credit.

## Models

| Work | Model | Effort | Price ($/1M in / out) |
| --- | --- | --- | --- |
| Implementing a ticket, a feature, a fix | `claude-sonnet-5-5` | high | 2 / 10 |
| Small mechanical ticket: one file, a text, a false alarm | `claude-haiku-5-5` | medium | 0.10 / 0.50 |
| Broad reading under 100K tokens: exploring a codebase, fan-out readers | `claude-haiku-5-5` | medium | 0.10 / 0.50 |
| Long-context reading (>100K up to 1M tokens): large docs, long diffs, whole areas | `gemini-4-hydrogen` | medium | 1.50 / 7.50 |
| Security-critical work: consents, permissions, secrets, auth, sandboxing | `claude-opus-5-5` | high | 4 / 20 |
| Verify and judge: adversarial refuters, scoring panels, final review before merge | `claude-opus-5-5` | high | 4 / 20 |
| Coordination: planning, decisions with the person, merges | the main session | | |
| Mechanical checks: CI state, PR lists, log reads | no model: shell or read-only tool | | |

How to apply it:

- **Always name the model.** Unpinned subagents inherit the parent session's model.
- **Subagent calls (`Task` / `spawn_subagent`):** pick the matching entry from this session's available subagent model list (when that list appends an effort suffix such as `-high`, use that exact slug).
- **Config pins (`~/.grok/config.toml`):** set per-type defaults under `[subagents.models]` (for example `explore = "claude-haiku-5-5"`) and default effort under `[models] default_reasoning_effort`. Supported effort values are `none`, `minimal`, `low`, `medium`, `high`, `xhigh` and `max`; the table uses `medium` and `high`.
- **Workflow scripts (`host.agent`):** give every agent of one stage the same model, effort, tools and working directory so the shared prompt prefix hits cache.
- **When work fits two rows, take the stronger model and higher effort.** A small security fix is still Opus high.

## Model rules

- **Haiku 5.5 (`claude-haiku-5-5`):** cheapest reliable reader ($0.10/$0.50, $0.01 cache read) while input stays under 100K tokens. Above 100K input tokens the price jumps 5x ($0.50/$2.50, $0.05 cache read), and subagents resend context every turn: keep each reader on one area, and send reads over 100K tokens to `gemini-4-hydrogen` or `claude-sonnet-5-5`. Never use Haiku for features, non-trivial fixes, security or reviews. The first Haiku ticket in a project gets an Opus diff review before merge. Never pin Haiku 4.5 (`claude-haiku-4-5-20251001`).
- **Sonnet 5.5 (`claude-sonnet-5-5`):** default implementation worker. 1M context at flat rates ($2/$10, $0.10 cache read).
- **Opus 5.5 (`claude-opus-5-5`):** security and verify/judge. 2x Sonnet ($4/$20, $0.20 cache read), 1M context at flat rates.
- **Gemini 4 Hydrogen (`gemini-4-hydrogen`):** 1M context flat ($1.50/$7.50, $0.075 cache read), cheaper than Sonnet for large reads. Read with it; keep code edits on Sonnet or Opus.
- **Fallbacks and cheap alternatives:** `gpt-5.6-terra` ($2/$12) when Claude is unavailable or GPT is requested; `glm-5p3-flash` ($0.15/$0.50) or `gpt-5.6-luna` ($0.20/$1.20) for cheap non-Claude reads. Avoid `gemini-4-carbon` ($4/$20 since 2026-12-01, same price as Opus 5.5) and `gpt-5.5` ($5/$30).
- **Fable 5.2 (`claude-fable-5-2`):** off by default ($8/$40, 2x Opus). Same three uses as in `SKILL.md` only (explicitly delegated product decision, one pre-PR UI screenshot review when delegated, final review of a security-critical or sign-in diff), as a short foreground call on a green budget.
- **Grok and Composer:** excluded unless the person explicitly asks, even though they are the only models in the weekly pool.

## Main session model

The owner's default in `~/.grok/config.toml` is `deepseek-v41-flash-1017` (`default_reasoning_effort = "none"`, $0.30/$1.20, $0.006 cache read). Keep it for quick questions, shell tasks and small fixes.

Suggest `/model <id>` only at a natural break (switching invalidates the prompt cache, so the next turn rereads the full conversation uncached):

- Multi-file refactor or careful design: `claude-sonnet-5-5` at high effort.
- A hard bug resisting two attempts, or security work: `claude-opus-5-5` at high effort, then switch back.
- Reading a large document or log (>100K tokens): `gemini-4-hydrogen`.

## Budget check

Run it in the main session before launching delegated work (a workflow, more than one subagent, a review, or new worker tasks) and between workflow phases.

- **No read-only tool exposes prepaid credit inside a session.** Before any run estimated over ~$5, ask the person for the credit balance and monthly additional-usage cap shown at `grok.com/dashboard/billing`.
- **The monthly cap stops runs even when credit remains.** Check it before a wide fan-out so a stage does not abort mid-run.
- **Individual plans pay no Cursor Token Rate.** Teams and Enterprise add $0.25/M tokens on third-party models whose cache-read price is $0.10/M or higher (`grok-build-pricing.md`).

Colors:

- **Green:** prepaid credit is more than 5x the estimated run cost and clear of the monthly cap. Default width: up to 8 agents per workflow run, 1 parallel cloud worker (Premium and above).
- **Yellow:** credit is between 1x and 5x the estimated run cost. Halve width (4 agents), run cheap reading stages first, and share the estimate before starting Sonnet or Opus stages.
- **Red:** credit is below the estimated run cost, the monthly cap is within reach, or no balance reading is available for a run over $5. Start nothing new. Finishing open work continues (a fix on an open PR, a final review in the main session, merging what is green). Tell the person once.

Rough uncached cost of one 100K-input / 4K-output turn: ~$0.24 on Sonnet 5.5, ~$0.48 on Opus 5.5, ~$0.012 on Haiku 5.5 (under 100K), ~$0.18 on Hydrogen. Cache reads cut repeated turns by roughly 90 to 95%. Record one measured line per project after the first real run:

```
run cost: YYYY-MM-DD Grok Build · <agents and models> = ~$X.XX (<tokens>)
```
