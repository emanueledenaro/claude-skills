# Budget detail for Grok Build

Companion to `SKILL.grok-build.md`. The Claude Code budget check, with the Claude plan profiles and the weekly window, stays in `budget.md`. This file holds the Grok Build numbers behind `SKILL.grok-build.md`, read on 2026-12-01 from `cursor.com/docs/models-and-pricing`, `aistudio.google.com/docs/pricing` and the Cursor Gemini 4 Hydrogen model page.

## Plans

| Plan | Price | Included usage | Third-party models |
| --- | --- | --- | --- |
| Free | $0 | limited | no |
| Plus | $8/mo | base | no |
| Premium | $30/mo | 4x Plus | list price from prepaid credit |
| Super | $100/mo | 15x Plus | list price from prepaid credit |
| Ultra | $200/mo | 50x Plus | list price from prepaid credit |
| Teams | per seat | matches the tier | list price + $0.25/M token rate |

Annual: Plus $80, Premium $300, Super $1,000, Ultra $2,000.

Legacy plans (Pro, Pro+, Ultra, Start, Teams Standard and Premium seats) keep two monthly pools and on-demand usage.

## What the weekly pool covers

Grok 4.7, Grok 4.6, Grok 4.5 and Composer 2.5 only. Rates when bought beyond the pool:

- Composer 2.5: $0.50 / $2.50. Fast: $3 / $15.
- Grok 4.5, 4.6, 4.7: $2 / $6. Fast: $4 / $12.
- Grok 4.7 500k: $4 / $12. Fast: $6 / $18.

Everything the person would actually want to use is outside the pool and bills from credit.

## Third-party prices, full list

Per million tokens, input / cache write / cache read / output. The `-` means the provider charges no cache-write fee.

| Model | In | Cache write | Cache read | Out |
| --- | --- | --- | --- | --- |
| Claude Haiku 5.5 | 0.10 | 0.125 | 0.01 | 0.50 |
| Claude Sonnet 5.5 | 2 | 2.50 | 0.10 | 10 |
| Claude Sonnet 5 | 2 | 2.50 | 0.20 | 10 |
| Claude Opus 5.5 | 4 | 5 | 0.20 | 20 |
| Claude Opus 5 | 5 | 6.25 | 0.50 | 25 |
| Claude Opus 4.8 | 5 | 6.25 | 0.50 | 25 |
| Claude Fable 5.2 | 8 | 10 | 0.20 | 40 |
| Claude Fable 5.1 | 10 | 12.50 | 0.25 | 50 |
| GPT-5.6 Luna | 0.20 | 0.25 | 0.02 | 1.20 |
| GPT-5.6 Terra | 2 | 2.50 | 0.20 | 12 |
| GPT-5.6 Sol | 4 | 5 | 0.40 | 20 |
| GPT-5.5 | 5 | - | 0.50 | 30 |
| GPT-5.4 | 2.50 | - | 0.25 | 15 |
| GPT-5.4 Mini | 0.75 | - | 0.075 | 4.50 |
| GPT-5.4 Nano | 0.20 | - | 0.02 | 1.25 |
| GPT-5.3 Codex | 1.75 | - | 0.175 | 14 |
| GPT-5.2 | 1.75 | - | 0.175 | 14 |
| GPT-5.1 | 1.25 | - | 0.125 | 10 |
| GPT-5 Mini | 0.25 | - | 0.025 | 2 |
| Gemini 4 Neon | 3 | - | 0.15 | 15 |
| Gemini 4 Carbon | 4 | - | 0.20 | 20 (was 2 / 10 until 2026-11-30) |
| Gemini 4 Argon | 2 | - | 0.10 | 10 |
| Gemini 4 Hydrogen | 1.50 | - | 0.075 | 7.50 |
| Gemini 3.8 Flash | 0.75 | - | 0.075 | 3.75 |
| Gemini 3.1 Pro | 2 | - | 0.20 | 12 |
| Gemini 3 Flash | 0.50 | - | 0.05 | 3 |
| Gemini 2.5 Flash | 0.30 | - | 0.03 | 2.50 |
| Kimi K3 | 3 | - | 0.30 | 15 |
| Kimi K2.7 Code | 0.95 | - | 0.19 | 4 |
| GLM 5.3 | 1.40 | - | 0.26 | 4.40 |
| GLM 5.3 Flash | 0.15 | - | 0.029 | 0.50 |
| GLM 5.2 | 1.40 | - | 0.26 | 4.40 |
| Muse Wonder | 4 | - | 0.20 | 20 |
| Muse Spark 1.3 | 1.25 | - | 0.15 | 4.25 |
| DeepSeek V4.1 Flash 1017 | 0.30 | - | 0.006 | 1.20 |

US data residency: available on most of the list. Gemini 4 Hydrogen, Claude 5.5 family, GPT-5.6 family and DeepSeek have it. Google's Gemini 4 family and Gemini 3 Pro do not on some rows. Choosing regional residency adds 10% on the models that support it.

## Haiku 5.5 long-context step

Above 100k input tokens the Haiku 5.5 price becomes 5x: $0.50 input, $0.625 cache write, $0.05 cache read, $2.50 output. A subagent at 120k tokens costs more than a Sonnet 5.5 subagent at the same size. Check the context before blaming the model.

## What to watch

- **Credit, not the pool, pays for every row in this file.** A big run with no credit fails at the first request.
- **The monthly cap wins over the balance.** Credit can sit there and the run still stops.
- **No read-only tool exposes the balance inside a session.** Ask the person for a screenshot of `grok.com/dashboard/billing`, or a number, before a run over about $5.
- **Cached reads are the cheap part.** A repeated-context run (a reviewer on the same diff, three turns) costs far less than three cold reads. Reuse the same prompt prefix across agents of one stage to get the cache.
- **Cursor Token Rate** ($0.25/M) applies to Teams and Enterprise seats only. On individual plans it does not.

## Sources

- [Models & Pricing](https://cursor.com/docs/models-and-pricing), read 2026-12-01.
- [Gemini 4 Hydrogen in Cursor](https://cursor.com/docs/models/gemini-4-hydrogen), read 2026-12-01.
- [Gemini API pricing](https://aistudio.google.com/docs/pricing), read 2026-12-01. Confirms Hydrogen at $1.50/$7.50 and that the 1M window is flat.
- [Introducing Gemini 4 Hydrogen](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/), 2026-11-12, updated 2026-11-16.
