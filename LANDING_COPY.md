# Landing Page Copy (`LANDING_COPY.md`)

## Hero Headline (9 words — limit ≤ 10)

**Cut Your LLM API Bill Without Sacrificing Quality**

## Subheadline (21 words — limit ≤ 25)

Audit your monthly spend across six providers, model safe downgrades, caching, batching, and smart routing—without double-counting.

## Primary CTA

**Calculate My LLM Costs**

*(Secondary CTA: **Explore How It Works**)*

---

## Social Proof Block

> **[MOCKED CONTENT — CLEARLY LABELED FOR ASSIGNMENT COPY SPEC ONLY; NOT RENDERED AS REAL CUSTOMER LOGOS ON THE LIVE SITE]**
>
> *"TokenPilot showed us our RAG pipeline was paying for 100% uncached tokens because our prefix fell under Anthropic's old caching threshold, while batching alone saved 38% overnight."* — **[Mocked Quote — Engineering Lead, Series A DevTools Startup]**
>
> **Mocked Metric Placeholder:** `[X]+` AI workloads audited across OpenAI, Anthropic, Gemini, Mistral, DeepSeek, and Groq. *(Replace with real customer quotes after completing `CUSTOMER_CONVERSATIONS.md`.)*

---

## Five FAQ Questions

1. **Is my data stored?**
   Your workload inputs remain in your browser's `localStorage` while you model scenarios. Nothing is written to our PostgreSQL database unless you click **Create Shareable Public URL** or submit your email—and public report pages never display emails, company names, or personal details.

2. **How accurate is this?**
   All token prices come directly from official provider pricing pages verified on December 15, 2026, computed deterministically using your exact input/output token ratio. We enforce provider-specific minimum caching prefix sizes, non-stacking rules, context-length cliffs, and DeepSeek peak/off-peak schedules instead of generic multipliers.

3. **How do you avoid double-counting caching and batch discounts?**
   TokenPilot splits each workload into four mutually exclusive traffic slices (real-time uncached, real-time cached, batch uncached, batch cached) so every token is billed exactly once. Where a provider forbids combining batch and caching, only the higher single discount is applied.

4. **Does the calculator rely on an LLM to do the math?**
   No. Groq is only used as an optional helper to convert plain-English descriptions into structured editable fields. Every cost, recommendation, and chart number comes from auditable TypeScript code.

5. **What happens if my setup is already cost-efficient?**
   If potential savings fall below $50/month or 5%, TokenPilot transparently tells you your current setup is already efficient and offers price-drop notifications instead of pushing unnecessary model changes.
