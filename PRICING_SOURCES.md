# Pricing Sources & Verification Record (`PRICING_SOURCES.md`)

All prices below are in **USD per 1,000,000 tokens** and match the active dataset in `server/src/data/modelCatalogue.ts` (last audited **2026-12-15**, snapshot tag `2026-12-15.v2`).

Unpublished or Enterprise Contact-Sales rates are strictly stored as `null` (rendered as `N/A`)—never assumed `$0`. Historical/deprecated baselines (`gpt-4.1`) and evaluation `preview` models are explicitly flagged and excluded from automated downgrade target rankings.

---

## 1. Audited Model Catalogue (19 Entries Across 6 Providers)

| Provider | Model Name | API ID (Official Aliases) | Availability | Input / 1M | Output / 1M | Cached Input / 1M | Batch Input / 1M | Batch Output / 1M | Cache Write, Storage & Pricing Conditions | Official Source URL | Date Checked |
|---|---|---|---|---:|---:|---:|---:|---:|---|---|---|
| OpenAI | GPT-5.4 | `gpt-5.4` | Active GA | `$2.50` | `$15.00` | `$0.25` | `$1.25` | `$7.50` | No write fee; min `1,024` tokens. Prompts `>272K` input scale `2×` input / `1.5×` output. Batch cached: `$0.125`. | https://openai.com/api/pricing/ | 2026-12-15 |
| OpenAI | GPT-5.2 | `gpt-5.2` | Active GA | `$1.75` | `$14.00` | `$0.175` | `$0.875` | `$7.00` | No write fee; min `1,024` tokens. Batch `50%` off (`$0.0875` cached batch). | https://openai.com/api/pricing/ | 2026-12-15 |
| OpenAI | GPT-5.4 Mini | `gpt-5.4-mini` | Active GA | `$0.75` | `$4.50` | `$0.075` | `$0.375` | `$2.25` | No write fee; min `1,024` tokens. Batch `50%` off (`$0.0375` cached batch). | https://openai.com/api/pricing/ | 2026-12-15 |
| OpenAI | GPT-4.1 | `gpt-4.1` (`gpt-4.1-2025-04-14`) | Deprecated (shutdown Jan 14, 2027) | `$2.00` | `$8.00` | `$0.50` | `$1.00` | `$4.00` | Notice Oct 14, 2026; min `1,024` tokens. Baseline calculation only; never recommended as target. | https://openai.com/api/pricing/ | 2026-12-15 |
| Anthropic | Claude Opus 5.5 | `claude-opus-5-5` | Active GA | `$4.00` | `$20.00` | `$0.20` | `$2.00` | `$10.00` | Min `512` tokens. Cache write: `$5.00` (5m TTL) / `$8.00` (1h TTL). Batch caching best-effort (`N/A` guaranteed). | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-15 |
| Anthropic | Claude Sonnet 5.5 | `claude-sonnet-5-5` | Active GA | `$2.00` | `$10.00` | `$0.10` | `$1.00` | `$5.00` | Min `512` tokens. Cache write: `$2.50` (5m) / `$4.00` (1h). Batch `50%` off. | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-15 |
| Anthropic | Claude Haiku 4.5 | `claude-haiku-4-5` (`claude-haiku-4-5-20251001`) | Active GA (Legacy) | `$1.00` | `$5.00` | `$0.10` | `$0.50` | `$2.50` | Min **`4,096` tokens**. Cache write: `$1.25` (5m) / `$2.00` (1h). Succeeded by Haiku 5.5 on current docs. | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-15 |
| Google Gemini | Gemini 3.1 Pro Preview | `gemini-3.1-pro-preview` | Preview | `$2.00` | `$12.00` | `$0.20` | `$1.00` | `$6.00` | `>200K` tier jumps to `$4.00` in / `$18.00` out / `$0.40` cached. Min `4,096` tokens; `$4.50/1M/hr` cache storage. Excluded from GA targets. | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-15 |
| Google Gemini | Gemini 3.5 Flash | `gemini-3.5-flash` | Active GA | `$1.50` | `$9.00` | `$0.15` | `$0.75` | `$4.50` | Thinking tokens billed as output. Min `4,096` tokens; `$1.00/1M/hr` cache storage. Batch `50%` off. | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-15 |
| Google Gemini | Gemini 3.1 Flash-Lite | `gemini-3.1-flash-lite` | Active GA | `$0.25` | `$1.50` | `$0.025` | `$0.125` | `$0.75` | Min `4,096` tokens; `$1.00/1M/hr` cache storage. Batch `50%` off. | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-15 |
| Mistral | Mistral Large 4 | `mistral-large-4` (`mistral-large-4-0`, `mistral-large-latest`) | Active GA | `$0.70` | `$2.10` | `$0.07` | `$0.35` | `$1.05` | Min `64` tokens (`prompt_cache_key`); no write fee. Regional EU/US `+10%`. Batch `50%` off. | https://docs.mistral.ai/infrastructures/inference/pricing/ | 2026-12-15 |
| Mistral | Mistral Small 4 | `mistral-small-4` (`mistral-small-2603`, `mistral-small-4-0-26-03`) | Active GA | `$0.15` | `$0.60` | `N/A` (`null`) | `$0.075` | `$0.30` | Official docs list cached input as `"-"` (not supported/published; caching yields `$0`). Batch `50%` off. | https://docs.mistral.ai/infrastructures/inference/pricing/ | 2026-12-15 |
| Mistral | Ministral 3 (3B) | `ministral-3-3b` (`ministral-3b-2512`, `ministral-3b-latest`) | Active GA | `$0.10` | `$0.10` | `N/A` (`null`) | `$0.05` | `$0.05` | Official docs list cached input as `"-"` (not supported/published; caching yields `$0`). Batch `50%` off. | https://docs.mistral.ai/infrastructures/inference/pricing/ | 2026-12-15 |
| DeepSeek | DeepSeek V4 Pro | `deepseek-v4-pro` (`DeepSeek-V4-Pro-0813`) | Active GA | `$0.66` off-peak / `$1.32` peak | `$1.98` off-peak / `$3.96` peak | `$0.022` off-peak / `$0.044` peak | `N/A` (`null`) | `N/A` (`null`) | Peak: Mon–Fri `01:00–04:00` & `06:00–10:00` UTC excl. CN holidays. Auto cache `>=64` tokens; **no Batch API**. | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-15 |
| DeepSeek | DeepSeek Flash (V4.1) | `deepseek-flash` (`DeepSeek-V4.1-Flash-1214`) | Active GA | `$0.15` off-peak / `$0.30` peak | `$0.60` off-peak / `$1.20` peak | `$0.003` off-peak / `$0.006` peak | `N/A` (`null`) | `N/A` (`null`) | Peak doubles rates (`$0.30/$1.20`). Legacy `deepseek-chat`/`reasoner` retired July 24, 2026. **No Batch API**. | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-15 |
| Groq | Qwen 3.8 27B | `qwen/qwen3.8-27b` | Preview | `$0.80` | `$4.00` | `N/A` (`null`) | `$0.40` | `$2.00` | Preview/evaluation status on Groq Console (excluded from GA targets). Prompt caching unsupported. | https://groq.com/pricing | 2026-12-15 |
| Groq | GPT-OSS 120B | `openai/gpt-oss-120b` | Active GA | `$0.33` | `$0.71` | `$0.17` | `$0.165` | `$0.355` | Auto prefix caching (`2h` TTL, `minCacheTokens: 1,024`). **Batch and caching do NOT stack** on Groq (`allowsBatchWithCaching: false`). | https://groq.com/pricing | 2026-12-15 |
| Groq | GPT-OSS 20B | `openai/gpt-oss-20b` | Active GA | `$0.17` | `$0.36` | `$0.09` | `$0.085` | `$0.18` | Auto prefix caching (`2h` TTL, `minCacheTokens: 1,024`). **Batch and caching do NOT stack** on Groq. | https://groq.com/pricing | 2026-12-15 |
| Groq | Llama 3.1 8B Instant | `llama-3.1-8b-instant` | Enterprise Contact Sales | `N/A` (`null`) | `N/A` (`null`) | `N/A` (`null`) | `N/A` (`null`) | `N/A` (`null`) | No self-serve public price published (`enterprise_contact_sales`); excluded from rankings and never treated as `$0`. | https://groq.com/pricing | 2026-12-15 |

---

## 2. Official Pricing Starting Points & Canonical Docs Referenced

- **OpenAI:** `https://openai.com/api/pricing/` & `https://platform.openai.com/docs/models`
- **Anthropic:** `https://www.anthropic.com/pricing` $\rightarrow$ canonical docs `https://platform.claude.com/docs/en/about-claude/pricing`
- **Google Gemini:** `https://ai.google.dev/gemini-api/docs/pricing`
- **Mistral:** `https://mistral.ai/pricing` $\rightarrow$ canonical inference table `https://docs.mistral.ai/infrastructures/inference/pricing/`
- **DeepSeek:** `https://api-docs.deepseek.com/quick_start/pricing`
- **Groq:** `https://groq.com/pricing` & `https://console.groq.com/docs/models`

---

## 3. Catalogue Notes, Coverage Gaps & Disclosed Mismatches

1. **DeepSeek Two-Model Lineup:** DeepSeek officially serves two active text API models (`deepseek-v4-pro` flagship and `deepseek-flash` mid-tier) following the July 24, 2026 retirement of legacy `deepseek-chat`/`deepseek-reasoner`. Rather than fabricating a 3rd smallest DeepSeek SKU, this gap is explicitly tracked in `CATALOGUE_METADATA.knownGaps`.
2. **Groq Enterprise Contact-Sales Model & Rate Verification:** `llama-3.1-8b-instant` does not publish public token pricing (`null`), leaving two fully priced active GA models (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`) plus one preview model (`qwen/qwen3.8-27b`) on Groq. Note also that `modelCatalogue.ts` uses the verified live `groq.com/pricing` figures (`$0.33/$0.71/$0.17` for `120B` and `$0.17/$0.36/$0.09` for `20B`) rather than older third-party snippets (`$0.15/$0.60` / `$0.075/$0.30`).
3. **Mistral Caching Support (`mistral-small-4`, `ministral-3-3b`):** Current `docs.mistral.ai/infrastructures/inference/pricing/` lists cached input as `"-"` (`null`) for both `mistral-small-4` and `ministral-3-3b`, unlike `mistral-large-4` (`$0.07`). Accordingly, caching yields exact `$0` for those two models in the optimizer.
4. **Anthropic & OpenAI Baseline Entries:** `claude-haiku-4-5` (`active`, legacy `$1/$5`) and `gpt-4.1` (`deprecated`, shutdown Jan 14, 2027) remain in the catalogue so existing teams running those models receive exact baseline billing rather than silent substitutions (`gpt-4.1` is strictly blocked from target downgrade recommendations).
5. **Time-Dependent & Unmodeled Conditions:** DeepSeek UTC Peak windows (`2×`) are explicitly user-selectable (`off_peak` default, `peak`, `blended` `20.83%`). Gemini cache **storage** fees (`$4.50` / `$1.00` per 1M/hr) are documented in `cacheLifetimeNote`, though `cachingCalculator.ts` does not automatically compute hourly storage duration charges unless explicitly added in a future release.
