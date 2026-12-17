# Technical Architecture — Meterline LLM Cost Optimizer (`TokenPilot`)

## 1. System Overview

The **Meterline LLM Cost Optimizer** (`TokenPilot`) is a client–server TypeScript web application split into a React 18 SPA frontend (`client/`), a stateless Express API (`server/`), and a Neon PostgreSQL database accessed via Prisma ORM. Optional plain-English workload extraction is isolated to a single server-side Groq API endpoint protected by strict Zod schemas and a transactional `$5.00/day` spend ceiling; all pricing lookups, benchmark gating, cost calculations, savings attributions, and recommendation logic execute deterministically in TypeScript.

---

## 2. Architecture Diagram

```mermaid
flowchart LR
  U["User Browser"] --> FE["Frontend SPA (React 18, Vite, Tailwind v4)"]
  FE -->|"Manual Config / Preset"| WI["Workload Input Builder"]
  FE -->|"Plain-English Text"| AI["AI Intake Parser (Groq API + Budget Guard)"]
  AI -->|"Editable Structured Drafts"| WI

  WI -->|"HTTP POST /api/optimizer/analyze"| API["Backend API (Express + Security Middleware)"]
  API --> ZOD["Schema Validation (Zod Strict)"]
  ZOD --> CAT["Pricing Catalogue (modelCatalogue.ts)"]
  CAT --> COST["Cost Engine (pricingResolver + Baseline)"]
  COST --> OPT["Optimization Engine (Downgrade, Cache, Batch, Routing, Committed)"]
  OPT --> REP["Results Report (KPIs, Charts, Stage Breakdown, Top 3)"]
  REP -->|"HTTP POST /api/reports"| DB[("Database: Neon PostgreSQL / Prisma ORM")]
  DB -->|"HTTP POST /api/leads & GET /api/reports/:publicId"| SHARE["Email Delivery (Resend) & Shareable Public URL"]
```

### Plain-English End-to-End Data Flow

1. **Plain-English Intake to Structured Drafts:** When a user types a natural-language workload description (or skips straight to manual editing), `PlainEnglishIntake.tsx` sends the text to `POST /api/intake/parse`. The backend checks IP rate limits and reserves a conservative `$5/day` budget slot in `DailyAiUsage`, asks Groq for strict JSON matching `GROQ_RESPONSE_JSON_SCHEMA`, validates every field with Zod `.strict()`, marks any omitted or unverified fields as inferred/unknown without substituting unknown models, and returns editable workload drafts for the user to confirm in `WorkloadContext`.
2. **Workload Processing in the Cost & Optimization Engine:** When the user clicks **Calculate Cost Optimization**, `OptimizerWorkspace` posts all validated workload lines and scenario toggles to `POST /api/optimizer/analyze`. The pure TypeScript engine resolves model-specific rate conditions (long-context multipliers, DeepSeek Peak/Off-Peak schedule, `null` Enterprise pricing) and passes unrounded dollar values through six sequential stages—Baseline Spend, Model Downgrade, Prompt Caching, Disjoint Batch Partitioning, Smart Routing, and Assumed 20% Committed Capacity—ensuring no request or token slice is discounted twice.
3. **Results Generation, Storage & Sharing:** The backend returns the complete breakdown and Top 3 quality-compliant model alternatives to populate Step 3 (`ResultsReportView`) and `/results`. Only when the user clicks **Create Shareable URL** or **Email Me This Report** does the backend snapshot the anonymized analysis into Neon PostgreSQL (`WorkloadReport`) and optionally dispatch a Resend email (`Lead`), returning a PII-free `/report/:publicId` link.

---

## 3. Technology Stack and Reasoning

| Layer | Technology | Rationale |
|---|---|---|
| **Frontend UI** | React 18, Vite 7, TypeScript, Tailwind CSS v4 | Fast HMR, strict type checking (`tsc -b`), zero-runtime CSS theming (Light/Dark `.dark` strategy). |
| **Charts & Forms** | Recharts, React Hook Form, Zod, Framer Motion, Axios | Clean horizontal savings visualization (`SavingsChart`), client validation before network calls, accessible animations, `60s` timeout for free-tier Render cold starts. |
| **Backend API** | Node.js, Express 4, TypeScript (`NodeNext` ESM) | Lightweight HTTP JSON layer compiled to `server/dist/server.js` via `server/tsconfig.build.json`. |
| **Validation & Security** | Zod `.strict()`, Helmet, CORS, `express-rate-limit` | Rejects extra/injected fields cleanly, enforces IP rate caps and origin allowlists. |
| **ORM & Database** | Prisma ORM + Neon PostgreSQL (`DATABASE_URL`) | Persistent schema across `ModelCatalogue`, `PricingSnapshot`, `WorkloadReport`, `WorkloadLine`, `Lead`, and `DailyAiUsage`. |
| **Optional Integrations** | Groq SDK (`openai/gpt-oss-120b`), Resend SDK | Free-tier AI JSON parsing and optional email delivery with zero hard dependency for core calculations. |

---

## 4. Frontend Architecture

- **Routing (`client/src/App.tsx`):**
  - `/` (`LandingPage.tsx`): Spacious full-viewport hero section, 3-step summary, 6 supported provider tiles, and CTA.
  - `/optimize` (`OptimizerPage.tsx`): Unified 3-step workspace (Step 1 Optional AI Intake, Step 2 Manual Workload Configuration & Scenario Toggles, Step 3 Inline Calculation Output Report).
  - `/pricing` (`PricingMethodologyPage.tsx`): 6-stage pipeline breakdown and filterable 19-model pricing table.
  - `/about` (`AboutPage.tsx`): Engineering principles and FAQ accordion.
  - `/results` (`ResultsPage.tsx`): Dedicated report view reading shared state.
  - `/report/:publicId` (`PublicReportPage.tsx`): Public, read-only snapshot fetched by `publicId` with dynamic Open Graph meta tags.
- **State Management:**
  - `WorkloadProvider` / `useWorkloadStore` (`client/src/context/WorkloadContext.tsx`, `client/src/hooks/useWorkloadStore.ts`): Single shared React Context syncing `workloads`, toggle flags (`preferSameProvider`, `enableModelDowngrade`, `enableSmartRouting`, `enableCommittedCapacity`), `lastAnalysis`, and `lastPublicId` with `localStorage`. Any edit clears stale `lastAnalysis` and `lastPublicId` consistently across views.
  - `ThemeProvider` / `useTheme` (`client/src/context/ThemeContext.tsx`): Persists `'dark'` (default) or `'light'` in `tokenpilot.theme.v1`.
- **Separation of Concerns:** The frontend stores zero pricing tables, model benchmark scores, optimization math, or secret API keys (`client/src/services/api.ts` communicates exclusively with backend JSON endpoints).

---

## 5. Backend Architecture

- **App Boot (`server/src/server.ts`, `server/src/app.ts`):** Sets `trust proxy = 1` (for accurate client IPs behind Render/reverse proxies), mounts Helmet, CORS, `100kb` JSON parser, root `/` JSON health metadata, general `/api` rate limiter, and `apiRoutes.ts`.
- **API Endpoints (`server/src/routes/apiRoutes.ts`):**
  - `GET /api/health` — Live DB connectivity status (`connected` / `unconfigured` / `error`), `aiEnabled` flag, and UTC `$5/day` AI budget status.
  - `GET /api/models` & `GET /api/models/providers` — Canonical verified pricing catalogue + `knownGaps`.
  - `GET /api/intake/budget` & `POST /api/intake/parse` — Daily AI spend status and Groq plain-English JSON parser (`aiIntakeLimiter`: `20/hr`).
  - `POST /api/optimizer/analyze` — Deterministic cost optimization engine execution.
  - `POST /api/reports`, `GET /api/reports/:publicId`, `GET /api/reports/:publicId/og.svg`, `GET /api/reports/:publicId/share` — Persistence, sanitized DTO retrieval, `1200×630` SVG OG image generation, and crawler HTML meta page.
  - `POST /api/leads` — Lead capture (`leadCaptureLimiter`: `12/hr`) with optional Resend email delivery.

---

## 6. Database Architecture and Data Models

Defined in `server/prisma/schema.prisma`:
- **`ModelCatalogue`**: Canonical store of model specs, multi-tier prices (`input`, `output`, `cachedInput`, `cacheWrite5m`, `cacheWrite1h`, `cacheStorage`, `batchInput`, `batchOutput`, `batchCachedInput`, `peakInput`, `peakOutput`, `peakCachedInput`), long-context multipliers, booleans (`supportsCaching`, `supportsBatch`, `allowsBatchWithCaching`), and verification dates.
- **`PricingSnapshot`**: Captures `versionTag` + `catalogueJson` whenever reports are saved so shared reports remain faithful to historical rates.
- **`WorkloadReport`** & **`WorkloadLine`**: Persist scenario flags, aggregate costs/savings, full `breakdownJson`, and line-item token inputs linked to a CSPRNG `publicId`. Contains zero PII.
- **`Lead`**: Isolated CRM/email table storing lowercase `email`, optional `companyName`, `role`, `monthlySpendBand`, `notifyPriceDrops`, `emailSent`, `emailError`, and one-way `ipHash`.
- **`DailyAiUsage`**: Keyed by `dateKey` (`YYYY-MM-DD` UTC), storing `callCount`, `estimatedTokens`, and `estimatedCostUsd`.

*(Fallback: `MemoryReportRepository` and `MemoryBudgetStore` are used automatically in local dev/tests when `DATABASE_URL` is absent; production throws explicitly if `DATABASE_URL` is missing when attempting to persist reports/leads.)*

---

## 7. AI Intake Pipeline

1. Visitor submits `description` (`10..2,500` chars) from `PlainEnglishIntake.tsx` to `POST /api/intake/parse`.
2. `intakeParseRequestSchema.strict()` validates string bounds.
3. `dailyBudgetGuard.ts` opens an atomic ledger reservation (`2 ×` conservative cost bound, minimum `$0.005/call`) before any network request leaves the server.
4. `intakeExtractor.ts` calls Groq (`temperature: 0.1`, `max_tokens: 1200`, `timeout: 15,000ms`) with `response_format: { type: 'json_schema', strict: true }` (falling back to `json_object` on HTTP `400`).
5. `parseAndNormalizeGroqJson()` validates JSON with `groqExtractionResponseSchema.strict()`, checks model IDs/aliases against `findModelById()` without substituting unknown models (`isUnknownModel: true`, `modelId: ''`), sets missing volumes/percentages to `0` while populating `estimatedFields`, `unknownFields`, and `explicitFields`, and returns editable drafts to the frontend for user confirmation before any calculation runs.

---

## 8. Workload Normalization and Schema Validation

- Client-side Zod validation (`workloadLineClientSchema` in `client/src/utils/formatters.ts`) enforces non-negative integers, finite bounds, and verified model IDs before posting.
- Authoritative server-side Zod validation (`workloadLineSchema` & `analyzeRequestSchema.strict()` in `server/src/validators/schemas.ts`) rejects negative numbers, `NaN`/`Infinity`, out-of-range shares (`0..100`), extra object keys, unknown `modelId`s, and `provider`/`modelId` mismatches with HTTP `400`.

---

## 9. Pricing Catalogue Architecture

`server/src/data/modelCatalogue.ts` exports `MODEL_CATALOGUE` (`19` entries, `PRICING_CATALOGUE_VERSION = '2026-12-15.v2'`). Features explicit nullable fields (preventing unpublished prices from defaulting to `0`), status classification (`active`, `preview`, `deprecated`, `enterprise_contact_sales`), caching minimums, non-stacking flags (`allowsBatchWithCaching`), DeepSeek time-window pricing (`off_peak` / `peak` / `blended`), and long-context threshold multipliers (`>272K` / `>200K`). `server/prisma/seed.ts` seeds PostgreSQL directly from this typed catalogue.

---

## 10. Deterministic Cost Engine

Implemented cleanly across pure TypeScript functions (`pricingResolver.ts`, `costEngine.ts`):
- Exact monthly token computation: `monthlyInputTokens = requestsPerMonth * avgInputTokens`; `monthlyOutputTokens = requestsPerMonth * avgOutputTokens`.
- `resolveEffectiveRates()` applies DeepSeek `off_peak` / `peak` (2×) / `blended` (`35/168 = 20.83%` peak weekly share) schedules and long-context tier multipliers (`>272K` OpenAI `2×/1.5×`; `>200K` Gemini `2×/1.5×`).
- `computeBaselineTokenCost()` calculates unrounded USD totals: `(monthlyInputTokens / 1e6) * inputPerM + (monthlyOutputTokens / 1e6) * outputPerM`. Full precision is retained internally across every stage (`cleanFloat(..., 12)`), and formatting/rounding occurs only at presentation.

---

## 11. Sequential Optimization Pipeline

`analyzeSingleWorkload()` processes each workload strictly in six sequential, non-overlapping stages so every token segment receives at most one rate:
1. **Baseline Spend (`C_0`):** Uncached baseline on current model (unavailable/`null` for Contact-Sales models).
2. **Model Downgrade (`C_1`):** `selectDowngradeAndTopThree()` filters `active` GA models matching context window, optional `preferSameProvider`, and `capabilityScore >= getPrimaryRequiredScore(taskType, qualityRequirement)`, picking the lowest total monthly cost on the workload's actual token mix (or keeping current model if none cheaper or downgraded toggle is off).
3. **Prompt Caching (`C_2`):** `evaluatePromptCaching()` applies `85%` hit / `15%` write-refresh amortization strictly when `supportsCaching`, `cachedInputPerM !== null`, and `avgInputTokens * (prefixShare/100) >= minCacheTokens`. Zero savings applied to output tokens.
4. **Batch Processing (`C_3`):** `computeDisjointPartitionCost()` splits inputs into 4 mutually exclusive segments—`realtimeUncached`, `realtimeCached`, `batchUncached`, `batchCached`—and outputs into 2 segments (`realtimeOut`, `batchOut`), preventing double-counting on the intersection slice using conservative/non-stacking rules.
5. **Smart Routing (`C_4`):** `simulateSmartRouting()` routes a task-specific share of real-time (`1 - batchShare`) traffic (`25%–40%` depending on `taskType`) ONLY when an eligible active GA model is strictly cheaper on standard and post-caching parity costs, pricing both portions independently (`primarySliceCost + routedSliceCost`). Equal-priced or costlier candidates yield `$0`.
6. **Committed Capacity (`C_5`):** When enabled, applies the assignment's hypothetical flat `20%` discount once to post-routing spend `C_4`, with explicit disclaimer disclosure.

---

## 12. Results Generation

`analyzeWorkloads()` aggregates totals across priced workloads (`currentMonthlyCost`, `optimizedMonthlyCost`, `monthlySavings`, `annualSavings`, `percentageReduction`, `savingsByLever`), computes conditional `ctaTier` (`enterprise_high_savings` `>$1,000/mo`, `already_efficient` `<$50/mo` or `<5%`, else `balanced`), attaches `actionableRecommendations` strictly for positive-saving levers (plus migration warnings for deprecated `gpt-4.1`), and populates `nonApplicableLevers` explanations for `$0` levers.

---

## 13. Email and Lead Capture Flow

`POST /api/leads` runs `leadCaptureLimiter` (`12/hr`), validates inputs with `createLeadSchema.strict()` (including empty-string honeypot `website`), ensures email-to-report deduplication, calls `sendReportEmail()` via Resend non-blockingly, hashes caller IP (`SHA-256`), and stores metadata in `Lead`. If `RESEND_API_KEY` is missing or Resend returns an error, the HTTP response still returns `201` with `reportUrl` and a non-blocking explanation so users can copy the URL immediately.

---

## 14. Public Report Sharing

`POST /api/reports` creates a `WorkloadReport` row keyed by a 21-character CSPRNG `publicId`. `GET /api/reports/:publicId` maps the record exclusively through `sanitizePublicReport()` (`server/src/services/reports/publicSanitizer.ts`), guaranteeing no `Lead`, email, company name, role, or `ipHash` fields can appear in JSON responses, SVG Open Graph images (`/og.svg`), or crawler HTML metadata pages (`/share`).

---

## 15. Security and Abuse Prevention

- Secrets (`GROQ_API_KEY`, `RESEND_API_KEY`, `DATABASE_URL`) remain strictly on the server; client code contains zero credentials.
- Express mounts Helmet security headers, strict normalized origin CORS (`CLIENT_ORIGIN` + `PUBLIC_APP_URL`), `100kb` payload limit, and three rate-limit tiers (`120/15m` API-wide, `20/hr` Groq intake, `12/hr` leads).
- Strict `.strict()` Zod schemas block unexpected property injection on all write/AI routes; `escapeHtml()` sanitizes dynamic strings in SVG/HTML share generators; IPs are SHA-256 hashed before persistence.

---

## 16. Error Handling and Fallback Behavior

### LLM Cost and Latency Controls (Actual vs. Missing)

- **Server-side API calls:** `GROQ_API_KEY` exists strictly in backend environment variables and is never bundled into frontend code.
- **Input length limits:** Requests to `POST /api/intake/parse` must pass `10..2,500` character limits (`intakeParseRequestSchema`), and payloads cap at `100kb`.
- **Request rate limits:** Express enforces `120 requests / 15 min` API-wide, `20 requests / hour` on AI intake, and `12 requests / hour` on lead emails per IP.
- **Daily AI spending cap:** Before calling Groq, `dailyBudgetGuard.ts` atomically checks and reserves `2 ×` the conservative token ceiling (minimum `$0.005/call`) inside a PostgreSQL transaction on `DailyAiUsage` against `AI_DAILY_BUDGET_USD` (hard-capped at `<= $5.00/day`).
- **Timeout behavior:** Groq SDK calls abort after `15,000ms` (`max_tokens: 1200`), mapping to HTTP `504` (`GROQ_TIMEOUT`); frontend Axios calls enforce `60,000ms` timeout (`api.ts`).
- **Structured output validation:** `groqExtractionResponseSchema.strict()` parses JSON and rejects malformed syntax or extra properties before user review.
- **Manual fallback when AI fails:** Any Groq error (`429`, `502`, `503`, `504`) sets `manualFallbackAvailable: true`, allowing uninterrupted manual calculation.
- **Missing controls identified honestly:** Rate limiters use in-memory stores per Node process (not yet Redis-backed across replicas), Groq `429` errors fail fast to manual fallback without automated retry/backoff or fallback to a secondary LLM provider, and Resend lacks a separate pre-flight daily counter ahead of Resend's 100/day free cap.

---

## 17. Scaling to 10,000 Reports per Day

At 10,000 reports/day (~`0.12` avg req/sec; ~`1–3` req/sec peak), the stateless optimization math (`<2ms`/request) is trivial compared to cold starts, DB connections, and third-party API quotas.

| Area | Currently Implemented | Proposed Future Improvements for 10K/Day |
|---|---|---|
| **Compute Hosting** | Single Render Free Node web service (`trust proxy = 1`; cold-start sleep). | Move to always-on horizontal Node containers (2+ instances behind load balancer) to eliminate 30–50s cold starts. |
| **Database & Indexes** | Single indexes on `createdAt`, `email`, `reportId`, unique `publicId`, transactional `DailyAiUsage`. | Upgrade Neon from Free auto-suspend to pooled Compute + PgBouncer pooling; add composite index `@@index([email, reportId])` on `Lead`. |
| **Caching** | Immutable `PricingSnapshot` versioning + `Cache-Control: public, max-age=3600` on `/og.svg`. | Cache `GET /api/models` in-memory/CDN and cache immutable `GET /api/reports/:publicId` responses in Redis/CDN edge (`immutable`). |
| **Rate Limits & Abuse** | In-memory `express-rate-limit` + Prisma `DailyAiUsage` transaction cap. | Back `express-rate-limit` with a shared Redis store across horizontal instances and add Cloudflare Turnstile if bot traffic spikes. |
| **Email Delivery** | Synchronous non-blocking Resend call during `POST /api/leads`. | Offload Resend sending to an async job queue (BullMQ / Inngest) with exponential backoff retries; upgrade off Resend 100/day free cap. |
| **AI Provider Quotas** | 15s timeout + `json_object` fallback + conservative `$5/day` cap (`groq free tier`). | Upgrade to Groq paid developer tier or multi-provider failover, and hash/cache normalized intake prompts in Redis to cut duplicate LLM calls. |
