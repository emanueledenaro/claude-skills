# Grok Build (Cursor) plans and pricing

Reference data for `grok-build.md`, read on 2026-12-01 from `cursor.com/docs/models-and-pricing`, `cursor.com/docs/models/gemini-4-hydrogen` and `aistudio.google.com/docs/pricing`.

## Plans (The X Subscription)

| Plan | Monthly | Annual | Included weekly pool | Third-party models |
| --- | --- | --- | --- | --- |
| Free | $0 | - | Limited | Not available |
| Plus | $8 | $80 | Base | Not available |
| Premium | $30 | $300 | 4x Plus | API list price from prepaid credit |
| Super | $100 | $1,000 | 15x Plus | API list price from prepaid credit |
| Ultra | $200 | $2,000 | 50x Plus | API list price from prepaid credit |
| Teams | $30 / $100 / $200 seat | - | Matches seat tier | API list price + $0.25/M Token Rate on eligible models |
| Enterprise | Custom | - | Pooled | API list price + $0.25/M Token Rate on eligible models |

Legacy Cursor plans (Hobby, Start, Pro, Pro+, Ultra, Teams Standard/Premium) keep two monthly pools (Cursor Models and Other Models) and on-demand usage.

## Weekly pool models (included)

Only these draw from the weekly pool; the rates below apply when buying beyond the pool ($/1M tokens, input / cache read / output):

- `composer-2.5`: $0.50 / $0.20 / $2.50 (Fast: $3 / $0.50 / $15)
- `grok-4.5`, `grok-4.6`, `grok-4.7`: $2 / $0.50 / $6 (Fast: $4 / $1 / $12; Grok 4.5 Fast output $18)
- `grok-4.7` 500k (>256k input): $4 / $1 / $12 (Fast: $6 / $1.50 / $18)

## Third-party models (prepaid credit)

All prices in USD per million tokens (input / cache write / cache read / output). A `-` under cache write means no separate write fee.

| Model | In | Cache write | Cache read | Out | Notes |
| --- | --- | --- | --- | --- | --- |
| `claude-haiku-5-5` | 0.10 | 0.125 | 0.01 | 0.50 | 5x on all rates above 100K input tokens ($0.50 / $0.625 / $0.05 / $2.50) |
| `glm-5p3-flash` | 0.15 | - | 0.029 | 0.50 | Hidden by default |
| `gpt-5.6-luna` | 0.20 | 0.25 | 0.02 | 1.20 | 1M context, 2x input >272K |
| `gpt-5.4-nano` | 0.20 | - | 0.02 | 1.25 | Hidden by default |
| `gpt-5-mini` | 0.25 | - | 0.025 | 2.00 | Hidden by default |
| `deepseek-v41-flash-1017` | 0.30 | - | 0.006 | 1.20 | Hidden by default; owner's chat default |
| `gemini-2.5-flash` | 0.30 | - | 0.03 | 2.50 | Hidden by default |
| `gemini-3-flash` | 0.50 | - | 0.05 | 3.00 | Hidden by default |
| `gemini-3.8-flash` | 0.75 | - | 0.075 | 3.75 | |
| `gpt-5.4-mini` | 0.75 | - | 0.075 | 4.50 | Hidden by default |
| `kimi-k2.7-code` | 0.95 | - | 0.19 | 4.00 | Hidden by default |
| `gpt-5.1` (Codex) | 1.25 | - | 0.125 | 10.00 | Hidden by default |
| `muse-spark-1.3` | 1.25 | - | 0.15 | 4.25 | Hidden by default; 1M flat |
| `glm-5p3` / `glm-5.2` | 1.40 | - | 0.26 | 4.40 | Hidden by default |
| `gemini-4-hydrogen` | 1.50 | - | 0.075 | 7.50 | 1M flat |
| `gpt-5.3-codex` / `gpt-5.2` | 1.75 | - | 0.175 | 14.00 | Hidden by default |
| `claude-sonnet-5-5` | 2.00 | 2.50 | 0.10 | 10.00 | 1M flat; default worker |
| `claude-sonnet-5` | 2.00 | 2.50 | 0.20 | 10.00 | Hidden by default; 2x cache read vs 5.5 |
| `gemini-4-argon` | 2.00 | - | 0.10 | 10.00 | |
| `gemini-3.1-pro` | 2.00 | - | 0.20 | 12.00 | |
| `gpt-5.6-terra` | 2.00 | 2.50 | 0.20 | 12.00 | 1M context, 2x input >272K |
| `gpt-5.4` | 2.50 | - | 0.25 | 15.00 | Hidden by default |
| `gemini-4-neon` | 3.00 | - | 0.15 | 15.00 | |
| `kimi-k3` | 3.00 | - | 0.30 | 15.00 | Hidden by default; 1M flat |
| `claude-opus-5-5` | 4.00 | 5.00 | 0.20 | 20.00 | 1M flat; security and review |
| `gpt-5.6-sol` | 4.00 | 5.00 | 0.40 | 20.00 | 1M context, 2x input >272K |
| `gemini-4-carbon` | 4.00 | - | 0.20 | 20.00 | Intro $2/$10 ended 2026-11-30 |
| `muse-wonder-1.0` | 4.00 | - | 0.20 | 20.00 | 1M flat |
| `claude-opus-5` / `4.8` | 5.00 | 6.25 | 0.50 | 25.00 | Hidden by default |
| `gpt-5.5` | 5.00 | - | 0.50 | 30.00 | Hidden by default |
| `claude-fable-5-2` | 8.00 | 10.00 | 0.20 | 40.00 | Off by default |
| `claude-fable-5-1` / `5` | 10.00 | 12.50 | 0.25 / 1.00 | 50.00 | Hidden by default |

Notes from the pricing page:

- **Regional data residency:** opting in adds 10% on eligible models (Claude 5.5 family, GPT-5.6 family, Gemini 4 family, DeepSeek support US data residency; Gemini 3.1 Pro and Muse do not).
- **Cursor Token Rate:** $0.25/M tokens on Teams and Enterprise only, skipped on included models, Cost mode, and third-party models with cache-read strictly under $0.10/M across all tiers (such as Haiku 5.5 under 100K, Hydrogen, Luna, DeepSeek, GLM Flash). Individual plans never pay it.

## Sources

- [Models & Pricing](https://cursor.com/docs/models-and-pricing), read 2026-12-01.
- [Gemini 4 Hydrogen in Cursor](https://cursor.com/docs/models/gemini-4-hydrogen), read 2026-12-01.
- [Gemini Developer API pricing](https://aistudio.google.com/docs/pricing), read 2026-12-01.
- [Introducing Gemini 4 Hydrogen](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/), published 2026-11-12, updated 2026-11-16.
