# Model Quality Tiers & Benchmark Evidence (`MODEL_TIERS.md`)

TokenPilot never ranks replacement models solely on input/output price. Every candidate recommendation in `server/src/services/optimizer/downgradeSelector.ts` and `routingSimulator.ts` is strictly gated by per-task capability scores stored in `server/src/data/benchmarkTiers.ts` (`MODEL_BENCHMARK_PROFILES`, checked **2026-12-15**).

---

## 1. Quality Tier Definitions & User Trade-Offs

| Score | Quality Requirement Label (`benchmarkTiers.ts`) | Quality Tier | Production Expectation & Trade-Off |
|---:|---|---|---|
| **3** | `must_stay_frontier` | **Frontier** | Highest reliability on open-ended multi-step agent loops, large-codebase synthesis, and subtle instruction adherence. Highest unit cost. |
| **2** | `good_enough` | **Strong Mid-tier** | High accuracy on scoped production chat, RAG/Q&A, summarization, structured JSON extraction, and bounded code tasks. May require prompt/canary evals on long-horizon reasoning compared to Frontier. |
| **1** | `cheapest_that_works` | **Economical / Small** | Fast, ultra-low-cost throughput suited for classification, binary routing, short summaries, and simple retrieval lookup. Unsuitable for multi-file code synthesis or autonomous agent planning. |
| **0** | *(Excluded)* | **Not Recommended** | Model is blocked from recommendation for that task type (e.g., 3B and 20B models score `0` for `code_generation` and `agentic_multi_step`). |

**Special Engine Rule (`getPrimaryRequiredScore()` in `downgradeSelector.ts`):** When a workload sets `taskType = agentic_multi_step` and `qualityRequirement = good_enough`, the primary model retains a **Frontier (`score = 3`)** anchor while Smart Routing splits `35%` of simpler real-time turns onto **Strong Mid-tier (`score >= 2`)** models—avoiding brittle full-pipeline downgrades on agentic workflows. Additionally, models with `pricingStatus !== 'active'` (`gpt-4.1` deprecated, `gemini-3.1-pro-preview` preview, `qwen/qwen3.8-27b` preview, `llama-3.1-8b-instant` Contact Sales) are excluded from target recommendations regardless of task score.

---

## 2. Public Benchmark & Documentation Sources Referenced

- **Artificial Analysis Intelligence Index v5.0.2** (`https://artificialanalysis.ai/`): Tracks frontier reasoning, FrontierCode, Terminal-Bench, HLE-Diamond, and tool-automation evaluations.
- **LMSYS Chatbot Arena Leaderboard** (`https://lmarena.ai/`): Pairwise human preference benchmarks for conversational Chat and general instruction quality (used qualitatively where specific sub-variant entries lag behind vendor launches).
- **SWE-bench / FrontierCode Tracking**: Agentic multi-file code-generation evaluations (`claude-opus-5-5`, `claude-sonnet-5-5`, `gpt-5.4`).
- **Official Provider Model Cards:**
  - OpenAI: `https://platform.openai.com/docs/models`
  - Anthropic: `https://platform.claude.com/docs/en/about-claude/models/overview`
  - Google Gemini: `https://ai.google.dev/gemini-api/docs/models`
  - Mistral: `https://docs.mistral.ai/getting-started/models/`
  - DeepSeek: `https://api-docs.deepseek.com/`
  - Groq Console: `https://console.groq.com/docs/models`

---

## 3. Compact Code Matrix Summary (`benchmarkTiers.ts`)

| Provider | Model ID | Chat | Class / Extract | Summarization | Code Gen | RAG / Q&A | Agentic |
|---|---|---:|---:|---:|---:|---:|---:|
| OpenAI | `gpt-5.4` | 3 | 3 | 3 | 3 | 3 | 3 |
| OpenAI | `gpt-5.2` | 3 | 3 | 3 | 2 | 3 | 2 |
| OpenAI | `gpt-5.4-mini` | 2 | 2 | 2 | 2 | 2 | 1 |
| OpenAI | `gpt-4.1` *(deprecated baseline)* | 2 | 3 | 3 | 2 | 2 | 2 |
| Anthropic | `claude-opus-5-5` | 3 | 3 | 3 | 3 | 3 | 3 |
| Anthropic | `claude-sonnet-5-5` | 3 | 3 | 3 | 3 | 3 | 2 |
| Anthropic | `claude-haiku-4-5` | 2 | 2 | 2 | 1 | 2 | 1 |
| Google | `gemini-3.1-pro-preview` *(preview)* | 3 | 3 | 3 | 3 | 3 | 3 |
| Google | `gemini-3.5-flash` | 2 | 3 | 3 | 2 | 2 | 2 |
| Google | `gemini-3.1-flash-lite` | 2 | 2 | 2 | 1 | 2 | 1 |
| Mistral | `mistral-large-4` | 3 | 3 | 3 | 3 | 3 | 3 |
| Mistral | `mistral-small-4` | 2 | 2 | 2 | 1 | 2 | 1 |
| Mistral | `ministral-3-3b` | 1 | 1 | 1 | 0 | 1 | 0 |
| DeepSeek | `deepseek-v4-pro` | 3 | 3 | 3 | 3 | 3 | 3 |
| DeepSeek | `deepseek-flash` | 2 | 3 | 3 | 2 | 2 | 2 |
| Groq | `qwen/qwen3.8-27b` *(preview)* | 2 | 2 | 2 | 2 | 2 | 2 |
| Groq | `openai/gpt-oss-120b` | 2 | 2 | 2 | 2 | 2 | 1 |
| Groq | `openai/gpt-oss-20b` | 1 | 1 | 1 | 0 | 1 | 0 |
| Groq | `llama-3.1-8b-instant` *(Enterprise null)* | 1 | 1 | 1 | 0 | 1 | 0 |

---

## 4. Complete Task-by-Task Evaluation Table (`Model × Task Type`)

| Provider | Model | Task Type | Quality Tier | Evidence Source | Reasoning | Limitations |
|---|---|---|---|---|---|---|
| OpenAI | `gpt-5.4` | Chat | Frontier (3) | OpenAI Models Docs / LMSYS | Top OpenAI conversational reliability and 1.05M context. | Highest OpenAI input/output price; 2×/1.5× cost cliff >272K input. |
| OpenAI | `gpt-5.4` | Classification / Extraction | Frontier (3) | OpenAI Models Docs | High deterministic JSON and strict instruction compliance. | Over-provisioned cost for simple high-volume labeling. |
| OpenAI | `gpt-5.4` | Summarization | Frontier (3) | OpenAI Models Docs | Strong long-document synthesis up to 1.05M tokens. | 2×/1.5× long-context multiplier triggers >272K input. |
| OpenAI | `gpt-5.4` | Code generation | Frontier (3) | Artificial Analysis / OpenAI Docs | Frontier coding reasoning and multi-file synthesis. | Premium `$15/1M` output rate impacts code-heavy responses. |
| OpenAI | `gpt-5.4` | RAG / Q&A | Frontier (3) | OpenAI Models Docs | Minimal hallucination on complex multi-document grounding. | Overkill compared to Flash/Mini on straightforward retrieval. |
| OpenAI | `gpt-5.4` | Agentic / Multi-step | Frontier (3) | Artificial Analysis / OpenAI Docs | Strong tool calling and multi-step planning reliability. | Expensive on uncached agent retry loops. |
| OpenAI | `gpt-5.2` | Chat | Frontier (3) | OpenAI Models Docs | Prior flagship chat strength with 400K context. | High `$14/1M` output fee vs newer mini/competitor tiers. |
| OpenAI | `gpt-5.2` | Classification / Extraction | Frontier (3) | OpenAI Models Docs | Reliable schema adherence on extraction prompts. | Weak unit economics for simple classification. |
| OpenAI | `gpt-5.2` | Summarization | Frontier (3) | OpenAI Models Docs | Accurate synthesis up to 400K context. | Smaller window than `gpt-5.4` (`400K` vs `1.05M`). |
| OpenAI | `gpt-5.2` | Code generation | Strong Mid-tier (2) | OpenAI Docs / Benchmark tracking | Strong code output, though superseded by `gpt-5.4` on complex coding. | Higher error rate on long-horizon repo refactors than 5.4. |
| OpenAI | `gpt-5.2` | RAG / Q&A | Frontier (3) | OpenAI Models Docs | Dependable citation and grounded answering quality. | High `$14/1M` output rate reduces ROI for verbose answers. |
| OpenAI | `gpt-5.2` | Agentic / Multi-step | Strong Mid-tier (2) | OpenAI Docs | Suitable for scoped tools, less capable than `5.4`/`Opus 5.5` on long loops. | Superseded by `gpt-5.4` on autonomous multi-step benchmarks. |
| OpenAI | `gpt-5.4-mini` | Chat | Strong Mid-tier (2) | OpenAI Models Docs | High speed and 70% cheaper than `gpt-5.4` for everyday chat. | Less nuance on subtle multi-constraint dialogues. |
| OpenAI | `gpt-5.4-mini` | Classification / Extraction | Strong Mid-tier (2) | OpenAI Models Docs | High-value structured JSON and classification accuracy. | May miss rare edge-case taxonomy ambiguities vs Tier 3. |
| OpenAI | `gpt-5.4-mini` | Summarization | Strong Mid-tier (2) | OpenAI Models Docs | Clean summarization up to 400K context at `$0.75/$4.50`. | Lower synthesis depth on highly technical multi-doc inputs. |
| OpenAI | `gpt-5.4-mini` | Code generation | Strong Mid-tier (2) | OpenAI Docs | Reliable single-file functions, SQL, and unit tests. | Not designed for full-repository architectural reasoning. |
| OpenAI | `gpt-5.4-mini` | RAG / Q&A | Strong Mid-tier (2) | OpenAI Models Docs | High throughput and good retrieval faithfulness. | Weaker complex cross-document inference vs Tier 3. |
| OpenAI | `gpt-5.4-mini` | Agentic / Multi-step | Economical (1) | OpenAI Docs | Useful only for simple, deterministic 1–2 tool invocations. | Prone to planning drift in long-horizon multi-step loops. |
| OpenAI | `gpt-4.1` | Chat | Strong Mid-tier (2) | OpenAI Models Docs | Strong instruction adherence (legacy baseline only). | **Deprecated** (shutdown Jan 14, 2027); never recommended. |
| OpenAI | `gpt-4.1` | Classification / Extraction | Frontier (3) | OpenAI Docs | Strong JSON/extraction accuracy at `$2/$8`. | **Deprecated** (shutdown Jan 14, 2027). |
| OpenAI | `gpt-4.1` | Summarization | Frontier (3) | OpenAI Docs | 1.04M context summarization strength. | **Deprecated** (shutdown Jan 14, 2027). |
| OpenAI | `gpt-4.1` | Code generation | Strong Mid-tier (2) | OpenAI Docs | Solid scoped coding baseline. | **Deprecated**; trails 5.4 and Claude 5.5 coding tiers. |
| OpenAI | `gpt-4.1` | RAG / Q&A | Strong Mid-tier (2) | OpenAI Docs | Accurate long-context Q&A baseline. | **Deprecated**; migrate before API EOL. |
| OpenAI | `gpt-4.1` | Agentic / Multi-step | Strong Mid-tier (2) | OpenAI Docs | Dependable tool calling for legacy workloads. | **Deprecated**; inferior to 5.4 on multi-step agents. |
| Anthropic | `claude-opus-5-5` | Chat | Frontier (3) | Artificial Analysis / Anthropic Docs | Nuanced tone, complex reasoning, 1M context. | Highest standard price (`$4.00/$20.00`). |
| Anthropic | `claude-opus-5-5` | Classification / Extraction | Frontier (3) | Anthropic Docs | Near-ceiling accuracy on ambiguous taxonomies. | Expensive unless amortized with 512-token prompt caching. |
| Anthropic | `claude-opus-5-5` | Summarization | Frontier (3) | Anthropic Docs | Executive-grade synthesis over dense long context. | Cache writes carry `1.25×` (5m) or `2×` (1h) surcharge. |
| Anthropic | `claude-opus-5-5` | Code generation | Frontier (3) | Artificial Analysis / SWE-bench / Anthropic Docs | ~59–65 Artificial Analysis tier; top autonomous coding capability. | Highest per-output cost (`$20/1M`). |
| Anthropic | `claude-opus-5-5` | RAG / Q&A | Frontier (3) | Anthropic Docs | Strong citation accuracy and refusal calibration. | High latency and spend for high-volume FAQ retrieval. |
| Anthropic | `claude-opus-5-5` | Agentic / Multi-step | Frontier (3) | Artificial Analysis / Anthropic Docs | Industry-leading multi-hour autonomous tool orchestration. | Cost escalates rapidly on multi-turn context growth. |
| Anthropic | `claude-sonnet-5-5` | Chat | Frontier (3) | Anthropic Overview Docs | Strong conversational quality at half of Opus 5.5 pricing. | Still `$2/$10`; pricier than Flash/Mistral/DeepSeek. |
| Anthropic | `claude-sonnet-5-5` | Classification / Extraction | Frontier (3) | Anthropic Overview Docs | Accurate structured extraction with 512-token cache floor. | Costly without batch/cache for massive classification pipelines. |
| Anthropic | `claude-sonnet-5-5` | Summarization | Frontier (3) | Anthropic Overview Docs | High quality summary adherence over 1M context. | Higher token cost than `gemini-3.5-flash` / `mistral-large-4`. |
| Anthropic | `claude-sonnet-5-5` | Code generation | Frontier (3) | Anthropic Overview Docs / SWE-bench | Anthropic recommended balanced tier for production coding. | Slightly trails Opus 5.5 on hardest multi-repo agents. |
| Anthropic | `claude-sonnet-5-5` | RAG / Q&A | Frontier (3) | Anthropic Overview Docs | Strong grounded retrieval QA + 95% cache read discount. | Cache writes bill `$2.50`–`$4.00/1M` on uncached prefixes. |
| Anthropic | `claude-sonnet-5-5` | Agentic / Multi-step | Strong Mid-tier (2) | Anthropic Overview Docs | Strong scoped multi-step agents at half Opus cost. | Below Opus 5.5 on deepest long-horizon planning. |
| Anthropic | `claude-haiku-4-5` | Chat | Strong Mid-tier (2) | Anthropic Pricing / Docs | Fast, responsive Anthropic chat at `$1/$5`. | Cache requires **`>=4,096` tokens**; legacy Haiku SKU. |
| Anthropic | `claude-haiku-4-5` | Classification / Extraction | Strong Mid-tier (2) | Anthropic Docs | Reliable fast classification within Anthropic stack. | Higher cost (`$1/$5`) than Flash-Lite/Mistral Small 4. |
| Anthropic | `claude-haiku-4-5` | Summarization | Strong Mid-tier (2) | Anthropic Docs | Fast concise document summaries (`200K` context). | Smaller context (`200K`) than 1M Sonnet/Gemini models. |
| Anthropic | `claude-haiku-4-5` | Code generation | Economical (1) | Anthropic Docs | Lightweight snippets and boilerplate edits only. | Weak on complex multi-file synthesis. |
| Anthropic | `claude-haiku-4-5` | RAG / Q&A | Strong Mid-tier (2) | Anthropic Docs | Low-latency retrieved chunk synthesis. | High 4,096-token cache floor limits short RAG prompts. |
| Anthropic | `claude-haiku-4-5` | Agentic / Multi-step | Economical (1) | Anthropic Docs | Suited for fast routing/classification steps only. | Limited multi-turn tool error recovery. |
| Google | `gemini-3.1-pro-preview` | All 6 Tasks | Frontier (3) | Google AI Pricing & Models Docs | 1M context, strong analytical/coding profile. | **`Preview` status** (`>200K` 2×/1.5× jump + cache storage `$4.50/hr`); excluded from GA targets. |
| Google | `gemini-3.5-flash` | Chat | Strong Mid-tier (2) | Google Gemini Docs | High speed and 1.05M context for broad chat. | Thinking tokens bill as output (`$9.00/1M`), raising variance. |
| Google | `gemini-3.5-flash` | Classification / Extraction | Frontier (3) | Google Gemini Docs | Strong multimodal/long-context extraction reliability. | `>=4,096` token cache floor blocks caching on short prompts. |
| Google | `gemini-3.5-flash` | Summarization | Frontier (3) | Google Gemini Docs | 1.05M context enables single-pass large-corpus summaries. | Thinking output pricing increases cost on reasoning prompts. |
| Google | `gemini-3.5-flash` | Code generation | Strong Mid-tier (2) | Google Gemini Docs | Balanced everyday coding at `$1.50/$9.00`. | Weaker than Frontier Opus/GPT-5.4 on complex architecture. |
| Google | `gemini-3.5-flash` | RAG / Q&A | Strong Mid-tier (2) | Google Gemini Docs | Massive context and batch support for corpus QA. | High cache threshold (`4,096`) and `$1.00/1M/hr` storage cost. |
| Google | `gemini-3.5-flash` | Agentic / Multi-step | Strong Mid-tier (2) | Google Gemini Docs | Capable tool calling with thinking support. | Reasoning/thinking tokens bill at `$9/1M` output rate. |
| Google | `gemini-3.1-flash-lite` | Chat | Strong Mid-tier (2) | Google Gemini Docs | Responsive lightweight chat at `$0.25/$1.50`. | Lower depth on complex open-ended guidance. |
| Google | `gemini-3.1-flash-lite` | Classification / Extraction | Strong Mid-tier (2) | Google Gemini Docs | High-volume extraction efficiency with 1.05M context. | Requires `>=4,096` tokens for context caching. |
| Google | `gemini-3.1-flash-lite` | Summarization | Strong Mid-tier (2) | Google Gemini Docs | Cost-effective document summarization with 50% Batch. | Less nuanced than Flash/Pro on dense technical briefs. |
| Google | `gemini-3.1-flash-lite` | Code generation | Economical (1) | Google Gemini Docs | Simple snippets, regex, and formatting scripts. | Not suited for non-trivial software engineering. |
| Google | `gemini-3.1-flash-lite` | RAG / Q&A | Strong Mid-tier (2) | Google Gemini Docs | Strong cost-performance ratio on retrieved chunks. | Minimum `4,096` prefix tokens required to cache. |
| Google | `gemini-3.1-flash-lite` | Agentic / Multi-step | Economical (1) | Google Gemini Docs | Sub-agent router / lightweight tool steps only. | Unreliable for complex autonomous planning loops. |
| Mistral | `mistral-large-4` | All 6 Tasks | Frontier (3) | Artificial Analysis (~25–26) / Mistral Docs | Strong European/multilingual coding, 1M context, `64`-token cache granularity, `$0.70/$2.10`. | Benchmarks show lower ceiling (~25–26) than Opus 5.5/GPT-5.4 (~59–65) on hardest FrontierCode; regional endpoints `+10%`. |
| Mistral | `mistral-small-4` | Chat, Class/Extract, Summ, RAG | Strong Mid-tier (2) | Mistral Pricing & Models Docs | Generalist mid-tier (`$0.15/$0.60`, `256K` context) with reliable JSON & 50% Batch. | Official docs publish **no cached-input rate (`null`)**; weaker on complex coding/agency (`score 1`). |
| Mistral | `mistral-small-4` | Code gen, Agentic | Economical (1) | Mistral Docs | Simple helper scripts and single-step tool calls. | Should not replace Tier 2/3 models on deep codegen/agents. |
| Mistral | `ministral-3-3b` | Chat, Class/Extract, Summ, RAG | Economical (1) | Mistral Models Docs | Ultra-low output cost (`$0.10/$0.10`; `$0.05` batch) for fast simple tasks. | 3B parameter limit; **no published caching (`null`)**; higher hallucination risk on hard queries. |
| Mistral | `ministral-3-3b` | Code gen, Agentic | Not Recommended (0) | Mistral Models Docs | Explicitly gated out (`0`) to prevent brittle output. | 3B capacity is insufficient for code generation or agents. |
| DeepSeek | `deepseek-v4-pro` | All 6 Tasks | Frontier (3) | Artificial Analysis (~21–23) / DeepSeek Docs | Reasoning flagship (`$0.66/$1.98` off-peak, 1M context, auto cache `$0.022`). | Scores behind Western flagships on FrontierCode; **no Batch API**; peak UTC hours `2×`; no vision; data-residency caveats. |
| DeepSeek | `deepseek-flash` | Class/Extract, Summarization | Frontier (3) | Artificial Analysis (~29–32) / DeepSeek Docs | V4.1-Flash shows strong benchmark jump (`~29–32`) at `$0.15/$0.60` off-peak. | **No Batch API**; UTC Peak hours `2×`; non-US hosting constraints. |
| DeepSeek | `deepseek-flash` | Chat, Code Gen, RAG, Agentic | Strong Mid-tier (2) | Artificial Analysis / DeepSeek Docs | Exceptional price-to-intelligence ratio + `$0.003` off-peak caching (`>=64` tokens). | Less polished tool-calling ecosystem than OpenAI/Anthropic; peak `2×` rates. |
| Groq | `qwen/qwen3.8-27b` | All 6 Tasks | Strong Mid-tier (2) | Groq Console Models Docs | Fast LPU multimodal/reasoning preview (`$0.80/$4.00`, 50% Batch). | **`Preview` status** (excluded from GA targets); caching unsupported; `$4/1M` output rate. |
| Groq | `openai/gpt-oss-120b` | Chat, Class/Extract, Summ, Code Gen, RAG | Strong Mid-tier (2) | Groq Models Docs & Artificial Analysis | 120B MoE open-weight running ~500 tps on Groq LPUs (`$0.33/$0.71`), caching `$0.17`, 50% Batch. | Trails top proprietary flagships on subtle reasoning; **Batch and cache do NOT stack** (`allowsBatchWithCaching: false`). |
| Groq | `openai/gpt-oss-120b` | Agentic / Multi-step | Economical (1) | Groq Console Docs | Fast execution for simple 1–2 turn tool steps. | Lower multi-turn planning depth than closed Frontier models. |
| Groq | `openai/gpt-oss-20b` | Chat, Class/Extract, Summ, RAG | Economical (1) | Groq Console Docs | Ultra-fast 20B MoE (`3.6B` active params, ~1,000 tps, `$0.17/$0.36`, caching `$0.09`). | Lower factual recall & reasoning ceiling; **Batch and cache do NOT stack**. |
| Groq | `openai/gpt-oss-20b` | Code gen, Agentic | Not Recommended (0) | Groq Console Docs | Explicitly gated out (`0`) for code synthesis and agent loops. | Small active parameter budget causes brittle multi-step execution. |
| Groq | `llama-3.1-8b-instant` | Chat, Class/Extract, Summ, RAG | Economical (1) | Groq Production Docs | Lightweight 8B speed for simple classification/chat. | **Enterprise Contact Sales (`null` pricing)** — never ranked or assumed `$0`. |
| Groq | `llama-3.1-8b-instant` | Code gen, Agentic | Not Recommended (0) | Groq Production Docs | Explicitly gated out (`0`). | Unpriced (`null`) + insufficient 8B parameter capacity. |

---

## 5. Benchmark Uncertainty & Caveats

- **Cross-Family Benchmark Non-Comparability:** Artificial Analysis Index v5.0.2 scores vary widely across providers holding the same "Flagship" role (~59–65 for `claude-opus-5-5` vs. ~25–26 for `mistral-large-4` and ~21–23 for `deepseek-v4-pro`). Setting `must_stay_frontier` enables cross-provider comparison against verified Tier 3 models unless `"Keep same provider"` (`preferSameProvider`) is checked; users prioritizing subtle reasoning parity should toggle `"Keep same provider"` or run prompt canary evaluations before switching families.
- **Public Benchmark Blind Spots:** Benchmarks measure standardized public prompts (MMLU-Pro, SWE-bench, FrontierCode), not private proprietary enterprise rubrics, latency budgets, JSON edge cases, or regional compliance requirements (e.g., DeepSeek external API residency vs. Mistral EU endpoints).
- **Incomplete Sub-Task Telemetry:** Where a model family lacks isolated official scores for a specific sub-task (e.g., `gemini-3.1-flash-lite` on complex `RAG/Q&A` vs. `Classification`), conservative scores derived from official model card positioning (`benchmarkTiers.ts`) are documented rather than claiming empirical benchmark equivalence.
