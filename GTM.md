# Go-To-Market Strategy (`GTM.md`)

> **Planning Note:** All traffic, conversion, and reach numbers below are explicit launch assumptions, not historical analytics.

## 1. Exact Target Customer & Priority Roles

Our primary buyer is a **technical founder or Head / VP of Engineering (highest-priority decision-maker)** paired with an **AI / ML Engineer, Founding Engineer, or Platform Engineer** champion at **Seed to Series B AI-native SaaS startups** spending **$1,500–$25,000/month** across two to six production LLM pipelines. We prioritize technical founders and engineering leaders because they hold both budget ownership and architectural authority to approve model swaps, batch queues, and gateway capacity contracts without multi-quarter procurement cycles.

## 2. Pain Points & Trigger Moments

Engineering teams rarely maintain spreadsheets mapping per-million input vs. output rates, cache token floors (`512`–`4,096` tokens), non-stacking batch rules, or benchmark quality gates across six providers. Teams actively search for an optimizer right after:
1. A monthly OpenAI/Anthropic bill jumps `2×–3×` following a feature launch.
2. Investor board prep reveals gross margins falling below `65%` due to token spend.
3. A frontier or mini model release signals cheaper alternatives, yet engineers lack time to compare exact workload token ratios cleanly.

## 3. Target Online Channels

- **Technical Communities:** Hacker News (`Show HN`), Reddit (`r/LocalLLaMA`, `r/SaaS`, `r/MachineLearning`).
- **Discord & Slack Groups:** AI engineering Discord servers (such as Latent Space) and MLOps practitioner communities.
- **Newsletters & X/Twitter:** Indie AI founder newsletters and engineering X/Twitter threads discussing Artificial Analysis benchmarks and inference economics.

## 4. 30-Day Plan to Acquire 100 Users ($0 Paid Ads — Assumed Projections)

| Channel | Target Audience | Distribution Method | Assumed Reach | Assumed Conversions | Why This Channel Fits |
|---|---|---|---|---|---|
| **Engineering Communities (`Show HN`, Reddit)** | AI/Founding Engineers & CTOs | Publish two transparent teardowns (*"Why Naive Caching Calculators Double-Count"* and *"Input vs. Output Token Ratios"*) linking to `/optimize`. | `1,800–2,500` readers | **45 active users** (~2% click-to-calculate) | Engineers click verifiable formulas and test real numbers immediately without paywalls. |
| **Discord, Newsletters & X/Twitter** | ML & Platform Engineers | Share side-by-side audit snapshots (`og.svg` cards) in benchmark threads and pitch developer-focused newsletter curators. | `1,200` impressions | **25 active users** (~2% conversion) | Visual Open Graph savings cards create natural curiosity among builders tracking model releases. |
| **Founder Outbound & Accelerator Slacks** | Seed/Series A Technical Founders | Send `25–30` personalized 2-minute cost audits to recent launch founders using real token estimates. | `30` targeted founders | **18 active users** (~60% try rate) | High-intent founders preparing Seed/Series A unit economics respond well to actionable savings breakdowns. |
| **Shareable Report Loop (`/report/:publicId`)** | Teammates & Finance Leads | Existing auditors share PII-free `/report/:publicId` links internally; every report ends with `"Analyze Your Own Stack"`. | `60` internal viewers | **12 new users** (~20% spin up own run) | Built-in virality turns single audits into multi-stakeholder evaluations. |

## 5. Unique Meterline-Only Distribution Channel

**Meterline's Proxy / SDK Pre-Onboarding Spend Audit.** Because Meterline's core gateway routes live customer LLM traffic, Meterline can embed a custom TokenPilot **"Pre-Contract ROI Audit"** in outbound sales emails and developer dashboard onboarding—turning raw request telemetry into a shareable savings forecast (including committed-capacity upside) in under two minutes.

## 6. Target Week-One Metrics (Assumptions)

- **80–120 unique visitors** launching `/optimize` with zero ad spend.
- **35+ completed analyses** (`>= 30%` visitor-to-calculation completion).
- **8–12 saved `/report/:publicId` URLs** (`~25%` share creation rate).
- **3–5 qualified high-spend leads** submitting emails with `monthlySpendBand >= $2,500/month`.
