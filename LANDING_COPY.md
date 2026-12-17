# Landing Page Copy Specification (`LANDING_COPY.md`)

> **Content Note:** Marketing copy below aligns strictly with actual implemented features in TokenPilot. Example figures cite verified catalogue prices (`gpt-5.4` & `mistral-small-4`), while social proof quotes are clearly marked illustrative placeholders (no fabricated customer names or logos).

---

## 1. Hero Section

- **Headline (7 words — limit $\le$ 10):**
  **Understand and Reduce Your LLM API Costs**
- **Subheadline (19 words — limit $\le$ 25):**
  **Model monthly token usage across six providers cleanly—compare verified downgrades, caching, batching, and routing with zero double-counting.**
- **Primary CTA:**
  **Calculate My LLM Costs** *(Implemented button/link routes: `Open Optimizer` $\rightarrow$ `/optimize`)*
- **Value Summary:**
  Replace error-prone spreadsheets with transparent, deterministic TypeScript financial math before switching models or negotiating capacity contracts.

---

## 2. Main Benefits

- **Real Token-Mix Accuracy:** Models your exact input-to-output token ratio instead of naive per-1M averages that miss expensive output tokens (`$15/1M` vs. `$2.50/1M`).
- **Zero Inflated Savings:** Separates real-time vs. async batch and cached vs. uncached slices mathematically so overlapping discounts never count twice.
- **Quality-First Recommendations:** Never suggests cheap sub-par models for coding or multi-step agents when you require Frontier or Strong Mid-tier quality.

---

## 3. How It Works

1. **Describe or Enter Workloads:** Paste a plain-English description for optional AI field extraction (Groq) or configure request counts, tokens, caching prefix %, and batch share manually.
2. **Run the Deterministic 6-Stage Engine:** Pure TypeScript evaluates verified rates across downgrades, prompt caching minimums, disjoint batch partitions, and smart routing.
3. **Inspect Reports & Share Safely:** Review per-workload tables, top three compliant alternatives, actionable steps, and PII-free shareable `/report/:publicId` links.

---

## 4. Optimization Features

- **Quality-Gated Model Downgrades:** Evaluates active GA models on exact monthly token volume.
- **Prompt Caching Verification:** Checks provider prefix minimums (`64` to `4,096` tokens) and cache-write fees (`85%` hit / `15%` refresh).
- **Async Batch Processing:** Applies published Batch API discounts strictly to deferrable traffic, respecting non-stacking rules.
- **Smart Routing Simulation:** Splits eligible real-time traffic (`25%–40%`) only to strictly cheaper candidates under identical pricing rules.
- **Committed Capacity Scenario:** Toggleable `20%` hypothetical committed discount clearly separated from list rates.

---

## 5. Example Savings Explanation *(Illustrative Catalogue Calculation)*

Consider a production chat workload running **40,000 requests/month** with **2,500 input** (`100M/mo`) and **500 output** (`20M/mo`) tokens on **GPT-5.4** (`$2.50` in / `$15.00` out per 1M):

- **Baseline Monthly Spend:** `(100 × $2.50) + (20 × $15.00) = $250 + $300 = $550.00/mo`.
- **Stage Breakdown Example (`Good enough is fine`):** Moving to **Mistral Small 4** (`$0.15` in / `$0.60` out) drops monthly baseline spend to `(100 × $0.15) + (20 × $0.60) = $27.00/mo`. Because Mistral Small 4 publishes `null` cached-input pricing, caching accurately reports `$0.00` savings—never invented estimates. With `0%` batchable share, batching also reports `$0.00`. Adding Meterline's optional `20%` hypothetical committed-capacity toggle brings remaining spend to `$21.60/mo`.

---

## 6. Trust & Transparency

- **AI Extracts Only — Code Computes Math:** Groq converts text into editable JSON fields; TypeScript calculates every dollar figure deterministically.
- **Honest Null & Status Flags:** Deprecated models (`gpt-4.1`), preview models, unpublished cache pricing, and Contact-Sales SKUs are visibly disclosed—never faked as `$0`.
- **Social Proof Placeholder *(Illustrative Only — Not Live Customer Evidence)*:**
  > *"[Illustrative Placeholder Quote] Moving output-heavy chat prompts off frontier baselines without guessing cache thresholds helped us visualize exact API savings in two minutes." — Illustrative Series A Engineering Lead Placeholder (No customer logos or live testimonials claimed).*

---

## 7. Frequently Asked Questions (5 Required FAQs)

1. **Is my data stored?**
   Your inputs stay inside your browser `localStorage` while editing and modeling scenarios. Snapshot data is saved to PostgreSQL only when you click **Create Shareable URL** or **Email Me This Report**—and public `/report/:publicId` links strip all emails and company details.
2. **How accurate is this?**
   All token prices come directly from official provider pricing pages verified on December 15, 2026 (`modelCatalogue.ts`), applied across exact monthly input/output token volumes, cache prefix floors, long-context tiers, and non-stacking rules without heuristic multipliers.
3. **Does the optimizer make API calls on my behalf?**
   No. TokenPilot never stores your OpenAI, Anthropic, Google, Mistral, or DeepSeek keys and never runs prompts against your production models. The only external LLM call is an optional backend Groq parser solely when you click **Extract Workloads** on plain-English intake.
4. **Which LLM providers are supported?**
   Six ecosystems totaling 19 entries (`18` priced + `1` Contact-Sales reference): **OpenAI**, **Anthropic**, **Google Gemini**, **Mistral**, **DeepSeek**, and **Groq** open-weight models (`GPT-OSS 120B/20B`, `Qwen 3.8 27B Preview`, `Llama 3.1 8B`).
5. **How does Meterline help reduce API spending?**
   TokenPilot highlights immediate code-level optimizations (cheaper task-compliant models, prompt caching, batch endpoints) alongside optional **Smart Routing** and a hypothetical **20% Committed-Capacity** scenario representing how Meterline aggregates routing and capacity volume for higher-spend teams.

---

## 8. Final CTA

**Stop Overpaying for Frontier Tokens on Routine Requests**
Run your workload through our deterministic 6-stage engine in under 60 seconds—no signup required.
**[Open Optimizer](/optimize)**
