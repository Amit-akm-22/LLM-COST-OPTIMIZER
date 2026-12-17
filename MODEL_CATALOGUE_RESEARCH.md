# Model Catalogue Research Summary (`MODEL_CATALOGUE_RESEARCH.md`)

**Date Checked:** `2026-12-15`

## Research Objectives & Approach

Per assignment guidelines, we started from official provider pricing and model documentation URLs across all six required provider groups (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq open-weight) and reconciled them against the project's supplied verified dataset.

### Official Sources Audited
- OpenAI: https://openai.com/api/pricing/ & https://platform.openai.com/docs/models
- Anthropic: https://platform.claude.com/docs/en/about-claude/pricing & https://platform.claude.com/docs/en/about-claude/models/overview
- Google Gemini: https://ai.google.dev/gemini-api/docs/pricing & https://ai.google.dev/gemini-api/docs/models
- Mistral: https://docs.mistral.ai/infrastructures/inference/pricing/ & https://docs.mistral.ai/getting-started/models/
- DeepSeek: https://api-docs.deepseek.com/quick_start/pricing & https://api-docs.deepseek.com/updates
- Groq: https://groq.com/pricing, https://console.groq.com/docs/models & https://console.groq.com/docs/deprecations

---

## Catalogue Coverage & Honest Gap Disclosure

Our central catalogue (`server/src/data/modelCatalogue.ts`) holds **19 total entries** across 6 providers (**18 entries with full USD rates + 1 Enterprise `null`-priced reference entry**):

1. **OpenAI (3 active + 1 verified deprecated baseline):** `gpt-5.4`, `gpt-5.2`, `gpt-5.4-mini` (active), plus `gpt-4.1` (`status: deprecated`, scheduled shutdown Jan 14, 2027 — preserved solely as a verified existing baseline `$2.00/$8.00/$0.50 cached`, never recommended as a downgrade target).
2. **Anthropic (3/3 priced):** `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-4-5` (`claude-haiku-4-5-20251001`). Verified `512`-token cache floor on 5.5 models vs `4,096`-token floor on Haiku 4.5, plus `1.25×` (5m) and `2×` (1h) cache-write pricing.
3. **Google Gemini (3/3 priced; 1 preview):** `gemini-3.1-pro-preview` (`status: preview`), `gemini-3.5-flash` (GA), `gemini-3.1-flash-lite` (GA). Verified `>200K` long-context tier on Pro (`$4/$18`) and `4,096`-token caching minimums.
4. **Mistral (3/3 priced):** `mistral-large-4` (`mistral-large-4-0`, `64`-token cache blocks), `mistral-small-4` (`mistral-small-2603`, `cached: null` per official `-` table entry), `ministral-3-3b` (`ministral-3b-2512`, `cached: null` per official `-` table entry). Verified `+10%` regional data-residency surcharge on EU/US endpoints.
5. **DeepSeek (2/2 active models — HONEST GAP):** Official DeepSeek docs (`api-docs.deepseek.com`) list **only two active API text models** (`deepseek-v4-pro` / `DeepSeek-V4-Pro-0813` and `deepseek-flash` / `DeepSeek-V4.1-Flash-1214`). Legacy `deepseek-chat` and `deepseek-reasoner` were retired on **July 24, 2026**, and `deepseek-v4-flash` maps to `deepseek-flash`. DeepSeek also **does not offer a Batch API** (instead offering 50% lower Off-Peak rates outside `01:00–04:00` and `06:00–10:00 UTC` M–F). **No 3rd DeepSeek model was fabricated.**
6. **Groq Open-Weight (3 priced + 1 Enterprise `null`):**
   - `openai/gpt-oss-120b` (`$0.33 / $0.71 / $0.17 cached`) and `openai/gpt-oss-20b` (`$0.17 / $0.36 / $0.09 cached`) updated directly to verified live `groq.com/pricing` rates (replacing stale `$0.15/$0.60` aggregator numbers). Batch 50% discounts do not stack with prompt caching on Groq.
   - `llama-3.1-8b-instant` (`null` / `null` / `null`) flagged `enterprise_contact_sales` because Groq lists Meta Llama 3.1/3.3 models as "Contact Sales (Enterprise)" on `console.groq.com/docs/models`. Never treated as `$0`.
   - `qwen/qwen3.8-27b` (`$0.80 / $4.00`, `cached: null`) added from verified `console.groq.com/docs/models` & `groq.com/pricing` (`status: preview`; deprecated models `qwen/qwen3-32b`, `llama-4-scout`, and `kimi-k2` were intentionally excluded).
