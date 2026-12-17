# Pricing Sources & Verification Record (`PRICING_SOURCES.md`)

All prices below are in **USD per 1,000,000 tokens** and match the active dataset in `server/src/data/modelCatalogue.ts` (snapshot `2026-12-15.v2`, originally compiled **2026-12-15**, and live cross-checked via web search against official provider documentation on **2026-12-17**).

Unpublished or Enterprise Contact-Sales rates are strictly stored as `null` (rendered as `N/A`)—never assumed `$0`. Historical/deprecated baselines (`gpt-4.1`) and evaluation `preview` models are explicitly flagged and excluded from automated downgrade target rankings.

*(Note: Application pricing values in `modelCatalogue.ts` were intentionally NOT altered during documentation generation; any discrepancy observed during the 2026-12-17 live check is documented honestly in Section 3 below.)*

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

## 3. Catalogue Notes, Live Check (`2026-12-17`) & Disclosed Mismatches

Live web verification on **2026-12-17** confirmed exact price parity for OpenAI (`gpt-5.4`, `gpt-5.2`, `gpt-5.4-mini`, `gpt-4.1`), Anthropic Opus/Sonnet 5.5, Google (`gemini-3.1-pro-preview`, `gemini-3.1-flash-lite`), Mistral (`mistral-large-4`, `mistral-small-4`, `ministral-3-3b`), DeepSeek (`deepseek-flash`), and Groq (`qwen/qwen3.8-27b`, `llama-3.1-8b-instant` Contact Sales). The following verified gaps and mismatches are preserved transparently without altering application code silently:

1. **Anthropic Legacy Haiku vs. Live Haiku 5.5:** Official Anthropic documentation currently highlights **Claude Haiku 5.5** (`$0.10 / $0.50` per 1M for prompts `<=100K`, `$0.50 / $2.50` `>100K`, `$0.01` cached), whereas `modelCatalogue.ts` still carries **`claude-haiku-4-5`** (`$1.00 / $5.00`, `$0.10` cached) as an active legacy SKU. Updating `modelCatalogue.ts` to add `claude-haiku-5-5` would require user approval for catalogue modification.
2. **Google Gemini Flash Updates:** Current Google Gemini docs also publish introductory promotional pricing for **Gemini 3.8 Flash** (`$0.75 / $3.75` through Dec 31, 2026; standardizing to `$1.50 / $7.50` Jan 1, 2027), alongside `gemini-3.5-flash` (`$1.50 / $9.00` in app vs `$0.50–$1.50 / $3.00–$9.00` observed across Flash variants).
3. **DeepSeek Two-Model Lineup:** DeepSeek officially serves two active text API models (`deepseek-v4-pro` flagship and `deepseek-flash` mid-tier) following the July 24, 2026 retirement of legacy `deepseek-chat`/`deepseek-reasoner`. Rather than fabricating a 3rd smallest DeepSeek SKU, this gap is explicitly tracked in `CATALOGUE_METADATA.knownGaps`.
4. **Groq Tier Spread & Enterprise Contact-Sales Model:** `llama-3.1-8b-instant` remains Enterprise Contact Sales (`null`), and `modelCatalogue.ts` retains the `$0.33/$0.71/$0.17` (`120B`) and `$0.17/$0.36/$0.09` (`20B`) list pricing (`groq.com/pricing`), whereas some third-party developer billing cards also show lower base tiers around `$0.15/$0.60` and `$0.075/$0.30`. Batch and caching strictly do NOT stack on Groq.
5. **Mistral Caching & Context Storage:** Current Mistral inference docs list cached input as `"-"` (`null`) for `mistral-small-4` and `ministral-3-3b`, so caching produces exact `$0` savings. Gemini hourly cache storage fees (`$4.50` / `$1.00` per 1M/hr) are noted in `cacheLifetimeNote` but not billed automatically without user retention hours.
