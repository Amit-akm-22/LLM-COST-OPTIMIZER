# Model Quality Tiers & Benchmark Evidence (`MODEL_TIERS.md`)

TokenPilot never ranks models across providers by price alone. Every workload recommendation is gated by a `(modelId, taskType) -> CapabilityScore` mapping grounded in public benchmarks and official provider documentation (checked **2026-12-15**).

---

## Capability Scale

| Score | Quality Requirement Satisfied | Meaning |
|---:|---|---|
| **3** | `must_stay_frontier`, `good_enough`, `cheapest_that_works` | **Frontier grade** — complex multi-step agents, architecture-level code generation, subtle reasoning. |
| **2** | `good_enough`, `cheapest_that_works` | **Strong Mid-tier** — production chat, RAG, summarization, extraction, and well-scoped coding. |
| **1** | `cheapest_that_works` only | **Economical capable** — fast, reliable for simple classification, extraction, short summaries, and basic Q&A. |
| **0** | None (Excluded) | **Not recommended** — e.g., 3B–20B models are gated out of complex code generation and multi-step agents. |

---

## Sources Used

1. **Artificial Analysis Intelligence Index (v5.0.2):** https://artificialanalysis.ai/ (aggregates FrontierCode, Terminal-Bench, HLE-Diamond, GDP.pdf, and automation tasks).
2. **OpenAI Models Documentation:** https://platform.openai.com/docs/models
3. **Anthropic Claude Models Overview:** https://platform.claude.com/docs/en/about-claude/models/overview
4. **Google Gemini Models & Pricing Docs:** https://ai.google.dev/gemini-api/docs/models
5. **Mistral Models Documentation:** https://docs.mistral.ai/getting-started/models/
6. **DeepSeek API Models Documentation:** https://api-docs.deepseek.com/
7. **Groq Console Models Documentation:** https://console.groq.com/docs/models

---

## Non-Comparability Caveat

Providers do **not** map cleanly 1:1 across tiers:
- Anthropic's flagship (`claude-opus-5-5` at `$4/$20`) and OpenAI's (`gpt-5.4` at `$2.50/$15`) score substantially higher on Artificial Analysis FrontierCode/Terminal-Bench (~59–65) than Mistral Large 4 (~25–26) or DeepSeek V4 Pro (~21–23), even though all four hold flagship roles within their own provider lineups.
- Conversely, `deepseek-flash` (V4.1-Flash-1214) actually outscores `deepseek-v4-pro` (0813) on newer Artificial Analysis evaluations (~29–32 vs ~21–23) while maintaining `tier 2` cost efficiency, though `v4-pro` remains DeepSeek's higher-priced reasoning SKU.
- Groq open-weight `gpt-oss-120b` optimizes throughput (~500 tokens/s on LPUs) and hardware sparsity rather than matching closed frontier reasoning ceilings.

---

## Per-Model Placement Across All 6 Task Types

| Model ID | Chat | Classification / Extraction | Summarization | Code Gen | RAG / Q&A | Agentic / Multi-step | Evidence & Judgment |
|---|---:|---:|---:|---:|---:|---:|---|
| `gpt-5.4` | 3 | 3 | 3 | 3 | 3 | 3 | OpenAI production flagship; 1.05M context, tool calling, frontier reasoning. |
| `gpt-5.2` | 3 | 3 | 3 | 2 | 3 | 2 | Prior flagship baseline; strong general Q&A, slightly behind 5.4 on agentic coding. |
| `gpt-5.4-mini` | 2 | 2 | 2 | 2 | 2 | 1 | High-speed OpenAI mini model; strong mid-tier for chat/RAG/scoped coding, weaker for long-horizon agents. |
| `gpt-4.1` | 2 | 3 | 3 | 2 | 2 | 2 | Deprecated OpenAI legacy baseline (shutdown Jan 14, 2027); excluded from downgrade recommendations. |
| `claude-opus-5-5` | 3 | 3 | 3 | 3 | 3 | 3 | Artificial Analysis top-tier coding/agentic scores (~59–65); official Anthropic agentic coding default. |
| `claude-sonnet-5-5` | 3 | 3 | 3 | 3 | 3 | 2 | Frontier coding/RAG/chat fidelity at 50% below Opus 5.5; `tier 2` for multi-hour agent loops. |
| `claude-haiku-4-5` | 2 | 2 | 2 | 1 | 2 | 1 | Fast Anthropic Haiku 4.5 baseline; strong classification/RAG/chat, limited for multi-file synthesis. |
| `gemini-3.1-pro-preview` | 3 | 3 | 3 | 3 | 3 | 3 | Google Pro preview tier (`status: preview`; excluded from default GA recommendations). |
| `gemini-3.5-flash` | 2 | 3 | 3 | 2 | 2 | 2 | 1.05M context & strong extraction/summarization; output includes thinking tokens. |
| `gemini-3.1-flash-lite` | 2 | 2 | 2 | 1 | 2 | 1 | High-frequency lightweight Gemini tier; strong cost/speed ratio for extraction & RAG. |
| `mistral-large-4` | 3 | 3 | 3 | 3 | 3 | 3 | Mistral flagship (Artificial Analysis ~25–26, 1M context, strong European/multilingual coding). |
| `mistral-small-4` | 2 | 2 | 2 | 1 | 2 | 1 | Efficient generalist mid-tier; reliable structured JSON/extraction, modest code ceiling. |
| `ministral-3-3b` | 1 | 1 | 1 | 0 | 1 | 0 | 3B edge model; gated out (`0`) of code generation and multi-step agents. |
| `deepseek-v4-pro` | 3 | 3 | 3 | 3 | 3 | 3 | DeepSeek flagship reasoning SKU (Artificial Analysis ~21–23, 1M context). |
| `deepseek-flash` | 2 | 3 | 3 | 2 | 2 | 2 | V4.1-Flash MoE (~29–32 Artificial Analysis); excels at extraction, summarization, and balanced coding. |
| `qwen/qwen3.8-27b` | 2 | 2 | 2 | 2 | 2 | 2 | Groq preview multimodal/reasoning model (`status: preview`; excluded from default GA recommendations). |
| `openai/gpt-oss-120b` | 2 | 2 | 2 | 2 | 2 | 1 | 120B MoE open-weight model (~500 tps); solid mid-tier chat/extraction/scoped code, weaker long-horizon agency. |
| `openai/gpt-oss-20b` | 1 | 1 | 1 | 0 | 1 | 0 | 20B open-weight model (~1,000 tps); great for routing/classification, gated out (`0`) of codegen & agents. |
| `llama-3.1-8b-instant` | 1 | 1 | 1 | 0 | 1 | 0 | Enterprise Contact Sales (`null` prices); excluded from cost ranking. |
