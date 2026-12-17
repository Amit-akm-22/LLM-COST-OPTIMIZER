# Go-To-Market Plan (`GTM.md`)

## Target User & Company Stage

TokenPilot targets **VP/Heads of Engineering, Staff AI Engineers, and technical founders at Seed to Series B AI-native startups** spending **$1,500 to $25,000 per month** across LLM APIs (typically 2–6 production pipelines such as customer support chat, RAG search, background extraction, and agentic workflows). At this stage, teams are too small for dedicated FinOps hires yet large enough that an unoptimized GPT-5.4 or Claude Opus bill noticeably compresses gross margins.

## Exact Trigger Moment

Users look for TokenPilot right after one of three moments:
1. A monthly OpenAI/Anthropic invoice jumps 2–3× after a feature launch or traffic spike.
2. Preparing unit-economics slides for a Seed/Series A board deck where gross margin drops below 65%.
3. A model family release makes engineers suspect their prompts are over-provisioned, but nobody has time to build a spreadsheet modeling input/output token ratios, cache minimums, and batch exclusions across six providers.

## Where Target Users Spend Time Online

- **Engineering communities:** Hacker News (`Show HN`), Reddit (`r/LocalLLaMA`, `r/SaaS`, `r/MachineLearning`), Latent Space Discord, and MLOps Community Slack.
- **Technical social feeds:** X/Twitter AI engineering circles (following LLM release benchmarks and Artificial Analysis threads) and technical LinkedIn founder/CTO posts.
- **Developer tooling ecosystems:** LangSmith/Helicone/LiteLLM GitHub discussions and framework cookbooks.

## Acquiring the First 100 Users in 30 Days ($0 Paid Budget)

1. **Days 1–7 — Direct Founder Outreach (25 users):** Message 40 engineering founders in indie hacker Slacks, college/accelerator alumni groups, and recent "Launch HN" threads offering a 2-minute cost audit using TokenPilot and sharing their sanitized report link.
2. **Days 8–15 — Benchmark Teardowns & Open-Source Tooling (45 users):** Publish two concrete, non-fluffy engineering posts (*"Why naive caching + batch calculators double-count LLM savings"* and *"How output-heavy vs. input-heavy workloads flip your cheapest model ranking"*) linking directly to TokenPilot on Hacker News, Dev.to, and `r/SaaS`.
3. **Days 16–30 — Shareable Report Loop & Micro-Communities (30+ users):** Every public `/report/:publicId` page ends with *"Analyze your own stack"* and includes clean social Open Graph previews so engineers share audits inside team Slack channels and FinOps threads.

## One Distribution Channel Unique to Meterline

**Meterline's own API proxy / telemetry onboarding and customer engineering pipeline.** Because Meterline sits directly in the path of developer LLM API traffic (or evaluates teams exploring committed capacity and smart routing), Meterline can embed TokenPilot as a zero-friction **"Pre-Onboarding Spend Audit"** link in outbound technical sales emails and post-signup activation flows—pre-populating real observed request/token volumes directly into TokenPilot to quantify exact dollar ROI before pitching committed capacity.

## What Good Week-One Metrics Look Like

- **80–120 unique visitors** reaching `/optimize` (zero paid ads).
- **35+ completed deterministic analyses** (`>30%` visitor-to-calculation rate).
- **8–12 saved/shared public reports** (`~25%` calculation-to-share rate).
- **3–5 qualified leads** (`monthlySpendBand >= $2,500/mo`) submitting work emails for follow-up.
