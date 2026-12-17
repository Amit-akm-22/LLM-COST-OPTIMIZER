# System Architecture — TokenPilot

## 1. High-Level System Diagram

```mermaid
flowchart LR
  U[Visitor Browser\nReact + Vite + Tailwind] -->|POST /api/intake/parse| API[Express API\nHelmet + CORS + RateLimit + Zod]
  U -->|POST /api/optimizer/analyze| API
  U -->|POST /api/reports & /api/leads| API

  API -->|Pre-flight Budget Check| BG[DailyAiUsage Guard\nHard <= $5.00/day Cap]
  BG -->|Allowed| GROQ[Groq API\nStrict JSON Schema]
  GROQ -->|Raw JSON| ZOD[Zod Schema Validator\nRejects invalid/extra keys]

  API --> ENGINE[Deterministic Cost Engine\nPure TS, Zero Express/LLM Deps]
  ENGINE --> CAT[Central Typed Model Catalogue\n+ Task Benchmark Matrix]

  API --> DB[(Neon PostgreSQL\nvia Prisma ORM)]
  API --> RESEND[Resend Email API\nNon-blocking Fallback]
```

---

## 2. End-to-End Data Flow

1. **Input Acquisition (`/optimize`):**
   - **Manual Path:** User enters workload lines via controlled forms (`WorkloadLineCard`). Form state syncs automatically to browser `localStorage` via `useWorkloadStore`.
   - **Plain-English AI Path:** User submits natural text (`<= 2,500` chars) to `POST /api/intake/parse`.
     1. Express applies IP rate limiting (`20/hour` on AI intake) and validates payload length with Zod.
     2. `dailyBudgetGuard` atomically checks and reserves a conservative buffered estimate against the UTC day's `$5.00` hard cap (`DailyAiUsage`).
     3. `intakeExtractor` invokes Groq with `response_format: { type: 'json_schema', strict: true }`, parses JSON, validates with `groqExtractionResponseSchema.strict()`, flags inferred/unknown fields, and returns editable drafts to the user.
2. **Deterministic Cost Optimization (`POST /api/optimizer/analyze`):**
   - Validates workload array with `analyzeRequestSchema`.
   - Passes clean inputs and lever flags (`preferSameProvider`, `enableModelDowngrade`, `enableSmartRouting`, `enableCommittedCapacity`) to `analyzeWorkloads()` (`server/src/services/optimizer/costEngine.ts`):
     - Resolves effective rates (context breakpoints `>272K` / `>200K`, DeepSeek Peak/Off-Peak, `null` enterprise rates).
     - Computes unrounded intermediate costs sequentially with auditable `stageDetails`: Baseline ($C_0$) $\rightarrow$ Model Downgrade ($C_1$) $\rightarrow$ Prompt Caching ($C_2$) $\rightarrow$ Disjoint Batch Partition ($C_3$) $\rightarrow$ Real-Time Smart Routing ($C_4$) $\rightarrow$ Assumed 20% Committed Capacity ($C_5$).
3. **Persistence & Shareable Reports (`POST /api/reports`, `GET /api/reports/:publicId`):**
   - Saves an immutable `WorkloadReport`, linked `WorkloadLine` rows, and `PricingSnapshot` reference in Neon PostgreSQL using a 21-char CSPRNG `publicId`.
   - Public GET endpoints pass records through `sanitizePublicReport()`, an explicit allowlist DTO that never queries or emits `Lead` data.
   - `GET /api/reports/:publicId/og.svg` renders a dynamic `1200×630` Open Graph card, and `/api/reports/:publicId/share` serves crawler-ready Open Graph + Twitter/X meta tags.
4. **Lead Capture & Email (`POST /api/leads`):**
   - Stores email, optional company/role/spend band, and SHA-256 IP hash in `Lead` (with honeypot spam check and per-report deduplication).
   - Calls Resend non-blockingly; if email fails or `RESEND_API_KEY` is unconfigured, the saved report URL is still returned cleanly.

---

## 3. Frontend & Backend Responsibilities

- **Frontend (`client/`):** UX, accessibility, responsive layout, `localStorage` draft persistence, client-side Zod pre-validation, Recharts visualization, and displaying server-computed metrics. Contains **zero** pricing tables, optimization math, or secret keys.
- **Backend (`server/`):** Security middleware (Helmet, origin-restricted CORS, IP rate limits), authoritative Zod validation, central verified pricing catalogue, pure TypeScript optimization engine, AI intake + `$5/day` spend cap, PostgreSQL persistence, OG SVG rendering, and Resend email delivery.

---

## 4. Database Architecture (Neon PostgreSQL + Prisma)

- `ModelCatalogue`: Canonical pricing entries, conditions, status, and verified dates.
- `PricingSnapshot`: Versioned JSON snapshot linked by `WorkloadReport` so shared historical reports never drift when live prices are updated.
- `WorkloadReport` & `WorkloadLine`: Normalized public cost calculations with zero PII columns.
- `Lead`: Isolated table for email, company, role, spend band, price-drop preference, and email delivery telemetry.
- `DailyAiUsage`: Keyed by UTC date (`YYYY-MM-DD`) to enforce the global `$5.00/day` AI spend ceiling inside database transactions.

---

## 5. Bounding LLM Cost, Latency & Estimating API Spend

- **How `$5/day` Hard Cap Works:** Before every Groq call, `dailyBudgetGuard.ts` reserves `2 ×` the conservative worst-case token cost (minimum `$0.005/call` floor) inside a Prisma transaction on `DailyAiUsage`. If `estimatedCostUsd + reserve > $5.00`, the call is rejected with HTTP `429` before any network request leaves the server.
- **Limitation of Estimating API Cost:** Groq's free-tier API returns token counts (`usage.total_tokens`), not an invoice amount, and Groq rate/price tiers can change without notice. Therefore, our tracker enforces a **conservative worst-case upper bound** (`$0.80/1M` input, `$4.00/1M` output × `2` safety factor) rather than claiming exact provider billing reconciliation.
- **Latency Bounds:** Groq calls enforce a `15,000ms` timeout and max `1,200` output tokens; Axios client uses a `25,000ms` timeout to absorb Render's ~60s cold-start wakeup gracefully, paired with a proactive `/api/health` warmup ping when `/optimize` mounts.

---

## 6. Security & Privacy Decisions

- `GROQ_API_KEY`, `RESEND_API_KEY`, and `DATABASE_URL` exist strictly in `server/.env`.
- Helmet headers, strict `CLIENT_ORIGIN` CORS allowlist, `100kb` JSON body ceiling, and tiered IP rate limits (`120/15m` general, `20/hr` AI intake, `12/hr` leads).
- Honeypot (`website`) spam trap on lead submissions and SHA-256 hashed IPs (never storing raw visitor IPs).
- Strict separation of `Lead` and `WorkloadReport` tables + `sanitizePublicReport()` allowlist guarantee no PII ever leaks on public URLs or OG images.

---

## 7. Scaling to 10,000 Reports / Day

At 10,000 reports/day (~0.12 avg req/sec, ~1–2 req/sec peak):
1. **Compute:** Move Express API off Render free tier to always-on horizontal Node containers behind a load balancer; the stateless optimizer engine is CPU-light (<2ms per request) and scales linearly.
2. **Database:** Upgrade Neon to pooled Launch/Scale compute (eliminating 5-min auto-suspend) and add a composite index on `(email, reportId)` in `Lead` plus Redis caching for `GET /api/reports/:publicId` (immutable reports have a 100% cache-hit potential via CDN/Redis).
3. **AI Intake:** Switch from free-tier Groq limits to a paid inference tier with higher TPM/RPM or async queue workers, and cache common normalized workload descriptions via hashed prompt cache in Redis.
4. **OG Images & Emails:** Offload Resend emails to a background job queue (e.g., BullMQ/Inngest) and cache rendered OG images at the CDN edge (`Cache-Control: public, max-age=86400`).
