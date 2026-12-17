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
| Google | `gemini-3.1-pro-preview` | Chat | Frontier (3) | Google AI Pricing & Models Docs | 1M context, strong conversational reasoning. | **`Preview` status** (`>200K` 2×/1.5× cliff + cache storage `$4.50/hr`); excluded from GA targets. |
| Google | `gemini-3.1-pro-preview` | Classification / Extraction | Frontier (3) | Google AI Pricing & Models Docs | High accuracy structured JSON extraction. | **`Preview` status**; excluded from default production downgrades. |
| Google | `gemini-3.1-pro-preview` | Summarization | Frontier (3) | Google AI Pricing & Models Docs | Single-pass long-document synthesis up to 1M tokens. | **`Preview` status** and `>200K` cost jump (`$4.00/$18.00`). |
| Google | `gemini-3.1-pro-preview` | Code generation | Frontier (3) | Google AI Pricing & Models Docs | Strong analytical & code reasoning profile. | **`Preview` status**; excluded from GA production suggestions. |
| Google | `gemini-3.1-pro-preview` | RAG / Q&A | Frontier (3) | Google AI Pricing & Models Docs | High-context retrieval synthesis across long inputs. | **`Preview` status** + `$4.50/1M/hr` cache storage fee. |
| Google | `gemini-3.1-pro-preview` | Agentic / Multi-step | Frontier (3) | Google AI Pricing & Models Docs | Strong planning & tool reasoning capability. | **`Preview` status** (API stability subject to preview changes). |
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
| Mistral | `mistral-large-4` | Chat | Frontier (3) | Artificial Analysis / Mistral Docs | Strong multilingual chat with 1M context & `64`-token caching. | Regional EU/US endpoints `+10%`; trails OpenAI/Anthropic top flagships on FrontierCode. |
| Mistral | `mistral-large-4` | Classification / Extraction | Frontier (3) | Mistral Models Docs | Reliable structured JSON & multilingual schema extraction. | Over-provisioned vs. `mistral-small-4` on simple high-volume labeling. |
| Mistral | `mistral-large-4` | Summarization | Frontier (3) | Mistral Models Docs | Handles 1M context synthesis with `64`-token cache granularity. | Slightly lower synthesis nuance than `opus-5-5` / `gpt-5.4`. |
| Mistral | `mistral-large-4` | Code generation | Frontier (3) | Artificial Analysis (~25–26) / Mistral Docs | Strong European & multilingual code synthesis at `$0.70/$2.10`. | Artificial Analysis score (~25–26) trails `opus-5-5` / `gpt-5.4` (~59–65) on hardest refactors. |
| Mistral | `mistral-large-4` | RAG / Q&A | Frontier (3) | Mistral Docs | Low `$0.07/1M` cached prefix rate fits repeated RAG corpora cleanly. | Regional compliance endpoints add `+10%` surcharge. |
| Mistral | `mistral-large-4` | Agentic / Multi-step | Frontier (3) | Artificial Analysis / Mistral Docs | Cost-efficient Tier 3 option supporting 1M context tool calls. | Lower long-horizon benchmark score (~25–26) than proprietary Western flagships. |
| Mistral | `mistral-small-4` | Chat | Strong Mid-tier (2) | Mistral Pricing & Models Docs | Generalist mid-tier (`$0.15/$0.60`, `256K` context) for everyday chat. | Official docs publish **no cached-input rate (`null`)** (`$0` cache savings). |
| Mistral | `mistral-small-4` | Classification / Extraction | Strong Mid-tier (2) | Mistral Pricing & Models Docs | Reliable JSON mode and 50% Batch discount for structured extraction. | No prompt caching support (`null`). |
| Mistral | `mistral-small-4` | Summarization | Strong Mid-tier (2) | Mistral Pricing & Models Docs | Balanced document summarization across `256K` context + Batch API. | No prompt caching support (`null`). |
| Mistral | `mistral-small-4` | Code generation | Economical (1) | Mistral Docs | Simple helper scripts and scoped syntax edits only. | Limited multi-file reasoning; rated `score 1` (below Tier 2 coding). |
| Mistral | `mistral-small-4` | RAG / Q&A | Strong Mid-tier (2) | Mistral Pricing & Models Docs | Solid grounded Q&A at `$0.15/$0.60`. | Cannot cache repeated retrieved context passages (`cached: null`). |
| Mistral | `mistral-small-4` | Agentic / Multi-step | Economical (1) | Mistral Docs | Single-step routing / lightweight function calls only. | Unsuitable for multi-step autonomous planning (`score 1`). |
| Mistral | `ministral-3-3b` | Chat | Economical (1) | Mistral Models Docs | Ultra-low output cost (`$0.10/$0.10`) for lightweight chat routing. | 3B parameter capacity; **no published caching (`null`)**. |
| Mistral | `ministral-3-3b` | Classification / Extraction | Economical (1) | Mistral Models Docs | Built for fast triage, tagging, and binary extraction (`$0.05` batch). | No prompt caching support (`null`). |
| Mistral | `ministral-3-3b` | Summarization | Economical (1) | Mistral Models Docs | Fast concise summaries on simple short/medium inputs (`256K` context). | Shallow synthesis depth; misses subtle nuance on technical prose. |
| Mistral | `ministral-3-3b` | Code generation | Not Recommended (0) | Mistral Models Docs | Explicitly gated out (`0`) to avoid broken syntax. | 3B capacity is insufficient for reliable code generation. |
| Mistral | `ministral-3-3b` | RAG / Q&A | Economical (1) | Mistral Models Docs | Basic factual Q&A on clear short contexts. | Higher hallucination risk on ambiguous RAG chunks. |
| Mistral | `ministral-3-3b` | Agentic / Multi-step | Not Recommended (0) | Mistral Models Docs | Explicitly gated out (`0`). | Cannot maintain reliable multi-step tool state. |
| DeepSeek | `deepseek-v4-pro` | Chat | Frontier (3) | Artificial Analysis / DeepSeek Docs | Reasoning flagship (`$0.66/$1.98` off-peak, 1M context, auto cache). | Peak UTC hours `2×`; no vision; external API data residency. |
| DeepSeek | `deepseek-v4-pro` | Classification / Extraction | Frontier (3) | DeepSeek API Docs | Strong structured reasoning and extraction accuracy. | **No Batch API**; `$0.66` off-peak / `$1.32` peak input. |
| DeepSeek | `deepseek-v4-pro` | Summarization | Frontier (3) | DeepSeek API Docs | 1M context + `$0.022` off-peak cache read for long text summaries. | **No Batch API**; no multimodal vision inputs. |
| DeepSeek | `deepseek-v4-pro` | Code generation | Frontier (3) | Artificial Analysis (~21–23) / DeepSeek Docs | Strong algorithmic & reasoning code output at low list rates. | Scores lower (~21–23) than `opus-5-5` / `gpt-5.4` on complex repo evals. |
| DeepSeek | `deepseek-v4-pro` | RAG / Q&A | Frontier (3) | DeepSeek API Docs | 96%+ off-peak caching discount (`$0.022/1M`) favors repeated RAG docs. | Peak-hour traffic (`01–04` & `06–10 UTC`) doubles cost to `$1.32/$3.96`. |
| DeepSeek | `deepseek-v4-pro` | Agentic / Multi-step | Frontier (3) | Artificial Analysis / DeepSeek Docs | Supports deep multi-step chain reasoning and tool use. | **No Batch API**; non-US hosting constraints for enterprise policy. |
| DeepSeek | `deepseek-flash` | Chat | Strong Mid-tier (2) | Artificial Analysis / DeepSeek Docs | Exceptional price-to-intelligence ratio (`$0.15/$0.60` off-peak). | Peak UTC windows double prices (`$0.30/$1.20`); no Batch API. |
| DeepSeek | `deepseek-flash` | Classification / Extraction | Frontier (3) | Artificial Analysis (~29–32) / DeepSeek Docs | V4.1-Flash MoE scores strongly (`~29–32`) on extraction benchmarks. | **No Batch API**; UTC Peak windows `2×`. |
| DeepSeek | `deepseek-flash` | Summarization | Frontier (3) | Artificial Analysis (~29–32) / DeepSeek Docs | High-value 1M context summarization + `$0.003` off-peak cache hits. | **No Batch API**; external hosting constraints. |
| DeepSeek | `deepseek-flash` | Code generation | Strong Mid-tier (2) | Artificial Analysis / DeepSeek Docs | Strong scoped coding at `$0.15/$0.60` off-peak. | Trails Frontier `opus-5-5` / `gpt-5.4` on large-repo debugging. |
| DeepSeek | `deepseek-flash` | RAG / Q&A | Strong Mid-tier (2) | DeepSeek Docs | Ultra-cheap auto prefix caching (`$0.003/1M`, min `64` tokens). | No Batch API; Peak UTC `2×` surcharge (`01–04` & `06–10 UTC`). |
| DeepSeek | `deepseek-flash` | Agentic / Multi-step | Strong Mid-tier (2) | DeepSeek Docs | Used as `35%` smart-routing target under DeepSeek V4 Pro primary. | Less mature tool-calling ecosystem than OpenAI/Anthropic. |
| Groq | `qwen/qwen3.8-27b` | Chat | Strong Mid-tier (2) | Groq Console Models Docs | Fast LPU inference with tunable reasoning preview (`$0.80/$4.00`). | **`Preview` status** (excluded from GA targets); no caching. |
| Groq | `qwen/qwen3.8-27b` | Classification / Extraction | Strong Mid-tier (2) | Groq Console Models Docs | High throughput + 50% Batch (`$0.40/$2.00`). | **`Preview` status**; no prompt caching support. |
| Groq | `qwen/qwen3.8-27b` | Summarization | Strong Mid-tier (2) | Groq Console Models Docs | Fast multimodal/text summarization (`131K` context). | **`Preview` status**; `$4.00/1M` output is pricier than GPT-OSS/Flash. |
| Groq | `qwen/qwen3.8-27b` | Code generation | Strong Mid-tier (2) | Groq Console Models Docs | Capable mid-tier coding throughput on Groq LPUs. | **`Preview` status**; subject to preview deprecation. |
| Groq | `qwen/qwen3.8-27b` | RAG / Q&A | Strong Mid-tier (2) | Groq Console Models Docs | Low latency retrieval Q&A on `131K` window. | **`Preview` status**; lacks prompt caching. |
| Groq | `qwen/qwen3.8-27b` | Agentic / Multi-step | Strong Mid-tier (2) | Groq Console Models Docs | Fast LPU execution for scoped multi-step reasoning. | **`Preview` status** (excluded from GA targets). |
| Groq | `openai/gpt-oss-120b` | Chat | Strong Mid-tier (2) | Groq Models Docs & Artificial Analysis | ~500 tps open-weight chat (`$0.33/$0.71`) with `$0.17` prefix caching. | **Batch & cache do NOT stack** on Groq. |
| Groq | `openai/gpt-oss-120b` | Classification / Extraction | Strong Mid-tier (2) | Groq Models Docs | Structured JSON output + 50% Batch (`$0.165/$0.355`). | Lower nuance on subtle ambiguous edge cases vs Tier 3. |
| Groq | `openai/gpt-oss-120b` | Summarization | Strong Mid-tier (2) | Groq Models Docs | Fast summary generation across `131K` window. | Batch & cache cannot be combined on Groq. |
| Groq | `openai/gpt-oss-120b` | Code generation | Strong Mid-tier (2) | Groq Models & Open-Weight Benchmarks | Reliable single-file code & SQL generation on LPU hardware. | Trails closed Frontier models (`gpt-5.4`/`opus-5-5`) on repo-wide refactors. |
| Groq | `openai/gpt-oss-120b` | RAG / Q&A | Strong Mid-tier (2) | Groq Models Docs | Built-in `1,024`-token prefix caching (`$0.17/1M`, `2h` TTL). | Volatile `2h` cache TTL; `131K` context ceiling. |
| Groq | `openai/gpt-oss-120b` | Agentic / Multi-step | Economical (1) | Groq Console Docs | Fast execution for 1–2 turn tool steps only. | Weaker multi-step error recovery than Frontier models (`score 1`). |
| Groq | `openai/gpt-oss-20b` | Chat | Economical (1) | Groq Console Docs | Ultra-fast ~1,000 tps MoE (`3.6B` active) at `$0.17/$0.36`. | Shallow world knowledge & reasoning ceiling. |
| Groq | `openai/gpt-oss-20b` | Classification / Extraction | Economical (1) | Groq Console Docs | Ideal low-cost classification & routing with `$0.085` batch. | **Batch & cache do NOT stack**. |
| Groq | `openai/gpt-oss-20b` | Summarization | Economical (1) | Groq Console Docs | Fast short-document summarization (`131K` context). | Not suited for dense executive or multi-doc synthesis. |
| Groq | `openai/gpt-oss-20b` | Code generation | Not Recommended (0) | Groq Console Docs | Explicitly gated out (`0`) to prevent brittle code generation. | 20B / 3.6B active params insufficient for coding reliability. |
| Groq | `openai/gpt-oss-20b` | RAG / Q&A | Economical (1) | Groq Console Docs | Low latency Q&A on clear factual chunks with `$0.09` caching. | Higher hallucination risk on multi-hop retrieval. |
| Groq | `openai/gpt-oss-20b` | Agentic / Multi-step | Not Recommended (0) | Groq Console Docs | Explicitly gated out (`0`). | Unsuitable for autonomous multi-step workflows. |
| Groq | `llama-3.1-8b-instant` | Chat | Economical (1) | Groq Production Docs | Ultra-fast 8B chat capability (`131K` context). | **Enterprise Contact Sales (`null` pricing)** — excluded from cost ranking. |
| Groq | `llama-3.1-8b-instant` | Classification / Extraction | Economical (1) | Groq Production Docs | High-speed 8B labeling / classification baseline. | **Enterprise Contact Sales (`null` pricing)** — never treated as `$0`. |
| Groq | `llama-3.1-8b-instant` | Summarization | Economical (1) | Groq Production Docs | Fast concise summaries on simple prose. | **Enterprise Contact Sales (`null` pricing)**; excluded from recommendations. |
| Groq | `llama-3.1-8b-instant` | Code generation | Not Recommended (0) | Groq Production Docs | Explicitly gated out (`0`). | Unpriced (`null`) + 8B model unsuitable for code synthesis. |
| Groq | `llama-3.1-8b-instant` | RAG / Q&A | Economical (1) | Groq Production Docs | Basic retrieval answering on clear prompts. | **Enterprise Contact Sales (`null` pricing)**; limited 8B reasoning depth. |
| Groq | `llama-3.1-8b-instant` | Agentic / Multi-step | Not Recommended (0) | Groq Production Docs | Explicitly gated out (`0`). | Unpriced (`null`) + 8B capacity unsuitable for multi-step agency. |

---

## 5. Benchmark Uncertainty & Caveats

- **Cross-Family Benchmark Non-Comparability:** Artificial Analysis Index v5.0.2 scores vary widely across providers holding the same "Flagship" role (~59–65 for `claude-opus-5-5` vs. ~25–26 for `mistral-large-4` and ~21–23 for `deepseek-v4-pro`). Setting `must_stay_frontier` enables cross-provider comparison against verified Tier 3 models unless `"Keep same provider"` (`preferSameProvider`) is checked; users prioritizing subtle reasoning parity should toggle `"Keep same provider"` or run prompt canary evaluations before switching families.
- **Public Benchmark Blind Spots:** Benchmarks measure standardized public prompts (MMLU-Pro, SWE-bench, FrontierCode), not private proprietary enterprise rubrics, latency budgets, JSON edge cases, or regional compliance requirements (e.g., DeepSeek external API residency vs. Mistral EU endpoints).
- **Incomplete Sub-Task Telemetry:** Where a model family lacks isolated official scores for a specific sub-task (e.g., `gemini-3.1-flash-lite` on complex `RAG/Q&A` vs. `Classification`), conservative scores derived from official model card positioning (`benchmarkTiers.ts`) are documented rather than claiming empirical benchmark equivalence.
