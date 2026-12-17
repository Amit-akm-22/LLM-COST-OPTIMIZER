# Meterline LLM Cost Optimizer (TokenPilot)

## Project Overview

The **Meterline LLM Cost Optimizer** (centralized in the application UI as **TokenPilot**) is a deterministic web application that estimates monthly LLM API expenditure and quantifies concrete cost-reduction opportunities across six providers without compromising required output quality. Built for **developers, startups, founding engineers, and engineering leaders**, it solves the problem of opaque, error-prone API cost spreadsheets by applying verified token rates, provider caching minimums, non-stacking batch exclusions, and benchmark-gated routing rules—using AI strictly for optional plain-English workload extraction rather than financial arithmetic.

> **Deployment & Media Status (Local Build Complete — Hosting Deployment Pending):**
> - **Deployed App URL:** `[Pending — push repository and deploy frontend to Vercel and backend to Render, then update this link]`
> - **Demo Video Link:** `[Pending — record 2–3 minute walkthrough after live deployment]`
> - **Screenshots (`docs/screenshots/`):** `[Pending — capture screenshots after deploying/running live]`

---

## Main Features (Implemented in Codebase)

- **Multi-Workload Configuration (`client/src/pages/OptimizerPage.tsx`, `client/src/components/intake/WorkloadLineCard.tsx`):** Add, edit, duplicate, remove, or load presets across multiple independent workloads with `localStorage` persistence via `WorkloadContext` (`client/src/context/WorkloadContext.tsx`), plus Dark/Light theme switching (`ThemeContext`).
- **AI-Powered Natural-Language Extraction (`POST /api/intake/parse`):** Converts plain-English workload descriptions into editable structured JSON via Groq (`GROQ_RESPONSE_JSON_SCHEMA` + `groqExtractionResponseSchema.strict()`), marking inferred or missing values and falling back to full manual entry if `GROQ_API_KEY` is omitted or Groq fails.
- **Verified Provider & Model Pricing Catalogue (`GET /api/models`):** Stores **19 model entries** (`18` USD-priced + `1` Enterprise `null`-priced model) across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq open-weight models (`server/src/data/modelCatalogue.ts`).
- **Deterministic LLM Cost Engine (`POST /api/optimizer/analyze`):** Computes separate monthly input/output token volumes (`requestsPerMonth × avgInputTokens` / `avgOutputTokens`), long-context multipliers (`>272K` OpenAI, `>200K` Gemini), and DeepSeek Peak vs. Off-Peak rates using unrounded floating-point arithmetic internally.
- **Model Downgrade Recommendations (`downgradeSelector.ts`):** Evaluates quality-compliant active GA candidates across the workload's exact input/output token mix while respecting `"Keep same provider"` when enabled.
- **Prompt Caching Optimization (`cachingCalculator.ts`):** Applies published cached-input and cache-write rates (blended `85%` hit / `15%` refresh) strictly when `supportsCaching` is true and prefix tokens meet provider minimums (`64` to `4,096` tokens).
- **Batch Processing Optimization (`batchCalculator.ts`):** Evaluates synchronous vs. async batch partitions across four disjoint input slices so Batch API discounts (`~50%`) never double-count prompt caching or violate provider non-stacking rules.
- **Smart Routing Simulation (`routingSimulator.ts`):** Splits a task-based real-time percentage (`25%–40%`) onto a strictly cheaper compliant model and prices both slices independently (yielding `$0` when equally priced or more expensive).
- **Committed-Capacity Simulation:** Models the assignment's hypothetical `20%` discount as an explicit, separately disclosed scenario toggle applied once to remaining post-routing spend.
- **Per-Workload Cost Breakdown & Top-3 Alternatives (`WorkloadBreakdownCard.tsx`, `ModelComparisonTable.tsx`):** Shows sequential 6-stage financial progression tables and ranks the top three quality-compliant alternatives per workload.
- **Email Report Delivery (`POST /api/leads`, `resendService.ts`):** Captures email and optional company/role/spend-band metadata in PostgreSQL and sends a report link via Resend, gracefully returning a copyable share link if email delivery is unavailable.
- **Public Shareable Reports (`POST /api/reports`, `GET /api/reports/:publicId`):** Creates persistent unguessable `/report/:publicId` URLs plus dynamic Open Graph SVG cards (`/api/reports/:publicId/og.svg`) that exclude all lead PII via `sanitizePublicReport()`.

---

## Screenshots and Demo

Capture real screenshots after running the local app or deploying live and place them at the placeholder paths below:

| View | Expected Asset Path | Status |
|---|---|---|
| 1. Landing & AI Workload Intake | `docs/screenshots/01-landing-and-intake.png` | `[Pending — capture screenshot]` |
| 2. Manual Workload Configuration | `docs/screenshots/02-workload-configuration.png` | `[Pending — capture screenshot]` |
| 3. Optimization Report & Tables | `docs/screenshots/03-optimization-report.png` | `[Pending — capture screenshot]` |

- **Live Walkthrough Video:** `[Pending — paste YouTube / Loom demo link here]`

---

## Installation and Quick Start

### Prerequisites

- **Node.js:** `20+` (tested cleanly on Node v24 with GitHub Actions configured on Node `22`)
- **npm:** `10+`
- **Database (optional locally, required in production):** Free [Neon PostgreSQL](https://neon.tech) connection string (`DATABASE_URL`); local development falls back cleanly to in-memory storage when `DATABASE_URL` is omitted.
- **AI / Email (optional):** Free keys for [Groq Console](https://console.groq.com) (`GROQ_API_KEY`) and [Resend](https://resend.com) (`RESEND_API_KEY`).

### 1. Clone the Repository

```bash
git clone https://github.com/Amit-akm-22/LLM-COST-OPTIMIZER.git
cd LLM-COST-OPTIMIZER
```

### 2. Install Dependencies

Root, server, and client each have their own `package.json` and `package-lock.json`:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 3. Configure Environment Variables

Copy the template files (never commit real `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 4. Generate Prisma Client & Sync Database Schema

```bash
npm run db:generate
# When DATABASE_URL points to your PostgreSQL / Neon instance:
npm run db:push
npm run db:seed
```

*(Note: `npm run db:migrate` is also defined in [package.json](package.json) for iterative local migrations via `prisma migrate dev`; `server/prisma/` currently stores `schema.prisma` and `seed.ts` without committed migration folders.)*

### 5. Start Development Servers

Run both backend (`http://localhost:4000`) and frontend (`http://localhost:5173`) concurrently from the repository root:

```bash
npm run dev
```

Or run them separately:

```bash
# Backend API only (tsx watch on port 4000)
npm --prefix server run dev

# Frontend Vite dev server only (port 5173, proxies /api -> localhost:4000)
npm --prefix client run dev
```

### 6. Build and Production Commands

```bash
npm run typecheck  # Type-checks both server (tsc --noEmit) and client (tsc -b)
npm run lint       # Runs ESLint across server and client
npm run test       # Runs Vitest suites (27 server + 10 client tests)
npm run build      # Compiles server/dist/server.js and client/dist/
npm --prefix server run start  # Starts production API (node dist/server.js)
```

---

## Environment Variables

### Backend (`server/.env`)

| Variable | Required? | Default / Example | Purpose |
|---|---|---|---|
| `PORT` | Optional | `4000` | Express server port (`Render` overrides dynamically). |
| `NODE_ENV` | Optional | `development` | `development`, `test`, or `production`. |
| `CLIENT_ORIGIN` | Yes in prod | `http://localhost:5173` | Comma-separated allowed CORS origins for the frontend. |
| `PUBLIC_APP_URL` | Yes in prod | `http://localhost:5173` | Base web URL used in share links and Resend emails. |
| `DATABASE_URL` | Required in prod | `postgresql://...?sslmode=require` | Neon PostgreSQL connection string for Prisma ORM. |
| `GROQ_API_KEY` | Optional | *(empty)* | Backend-only Groq key for plain-English JSON extraction. |
| `GROQ_MODEL` | Optional | `openai/gpt-oss-120b` | Structured-output Groq model identifier. |
| `AI_DAILY_BUDGET_USD` | Optional | `5.00` | Hard daily USD cap enforced by `dailyBudgetGuard.ts` (capped at `<= $5.00`). |
| `RESEND_API_KEY` | Optional | *(empty)* | Resend transactional email key for sending saved report links. |
| `RESEND_FROM_EMAIL` | Optional | `TokenPilot <onboarding@resend.dev>` | Verified sender address used in outgoing emails. |

### Frontend (`client/.env`)

| Variable | Required? | Default / Example | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | Yes in prod | `/api` (or `http://localhost:4000/api`) | Backend API base URL consumed by Axios (`api.ts`). |
| `VITE_APP_NAME` | Optional | `TokenPilot` | Centralized UI product title in `client/src/config/branding.ts`. |

---

## Architecture and Technology Stack

- **Frontend:** React 18, Vite 7, TypeScript, Tailwind CSS v4, React Router 7, Recharts, Framer Motion, React Hook Form, Zod, Axios, Lucide React (`Home`, `Optimizer`, `Pricing Data & Methodology`, `About`, `/results`, `/report/:publicId`).
- **Backend:** Node.js, Express 4, TypeScript (`tsconfig.build.json` $\rightarrow$ `dist/server.js`), Prisma ORM 6, Zod, Helmet, CORS, `express-rate-limit`, Groq SDK, Resend SDK.
- **Database:** PostgreSQL (Neon Free Tier via Prisma).

See [ARCHITECTURE.md](ARCHITECTURE.md) for system flowcharts, data flow, security controls, and scaling architecture.

---

## Important Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — System design, Mermaid flowchart, data flow, cost controls, and 10K/day scaling.
- [TESTS.md](TESTS.md) — Vitest + Supertest suite inventory, commands, and actual executed results (`37/37` tests).
- [.github/workflows/ci.yml](.github/workflows/ci.yml) — Automated GitHub Actions lint, typecheck, test, and build workflow.
- [PRICING_SOURCES.md](PRICING_SOURCES.md) — Audited pricing sheet across all 19 catalogue entries and official sources.
- [MODEL_TIERS.md](MODEL_TIERS.md) — Task-by-task quality tiers (`Frontier`, `Strong Mid-tier`, `Economical`) with benchmark sources.
- [PROMPTS.md](PROMPTS.md) — Exact Groq system/user prompts, JSON schema, Zod validation, and fallback handling.
- [GTM.md](GTM.md) — Zero-ad launch plan to acquire the first 100 target users for Meterline.
- [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) — Funnel, LTV/CAC, and 18-month mathematical model toward `$1M ARR`.
- [LANDING_COPY.md](LANDING_COPY.md) — Marketing copy, hero limits, social proof placeholders, and 5 assignment FAQs.
- [METRICS.md](METRICS.md) — North Star metric, 3 input metrics, planned event schema, and pivot threshold.

---

## Technical & Product Decisions (Trade-Offs)

1. **Pure TypeScript Cost Engine vs. LLM Calculations:**
   - **Chosen:** Isolated all pricing, baseline math, caching, batching, and routing rules inside `server/src/services/optimizer/`.
   - **Why & Alternative Considered:** Using an LLM to calculate costs risks arithmetic hallucinations, unstable recommendations, and runtime API charges. Pure TypeScript guarantees deterministic repeatability and works cleanly offline or without `GROQ_API_KEY`.
   - **Consequence:** New provider pricing conditions require code/catalogue releases (`modelCatalogue.ts`), though historical shared reports remain frozen via `PricingSnapshot`.
2. **Disjoint 4-Slice Token Partition vs. Multiplicative Discount Stacking:**
   - **Chosen:** Split traffic into four non-overlapping input partitions (`realtime uncached`, `realtime cached`, `batch uncached`, `batch cached`) and enforce `allowsBatchWithCaching` rules (`batchCalculator.ts`).
   - **Why & Alternative Considered:** Naively subtracting caching percentage then batch percentage over the same total dollar figure inflates estimated savings and violates provider terms (e.g., Groq forbids batch+cache stacking).
   - **Consequence:** Reported savings can appear slightly lower than competitor calculators, but numbers reconcile cleanly to final optimized spend (`baseline - optimized === sum of stage savings`).
3. **Neon Free Tier vs. Render Managed Postgres (Free 30-Day Limit):**
   - **Chosen:** Neon PostgreSQL configured via Prisma ORM + `server/prisma/schema.prisma`.
   - **Why & Alternative Considered:** Render's free PostgreSQL tier expires 30 days after creation, risking broken public links during extended evaluations; Neon free tier stays persistent (within 1 GB storage / 100 CU-hours monthly).
   - **Consequence:** Neon suspends compute after ~5 minutes of idle time, adding ~1–2s latency to the first cold DB query.
4. **Shared React `WorkloadContext` vs. Per-Component Hook State + No Auth MVP:**
   - **Chosen:** Single app-wide `WorkloadProvider` backed by `localStorage` without login gating.
   - **Why & Alternative Considered:** Early hook-level state left stale outputs across same-page component trees, and adding mandatory login adds severe funnel friction before a visitor ever sees savings.
   - **Consequence:** Visitors can inspect optimization breakdowns instantaneously without accounts, while multi-user workspace teams rely on generated `/report/:publicId` links rather than account history.
5. **Strict Explicit Gap Reporting (`null` / `deprecated` / `preview`) vs. Synthesizing 18 Uniform Rows:**
   - **Chosen:** Preserved `null` for `mistral-small-4` / `ministral-3-3b` caching and `llama-3.1-8b-instant` Contact-Sales pricing, flagged `gpt-4.1` deprecated, and excluded `preview` models from default production recommendations.
   - **Why & Alternative Considered:** Filling missing fields with zeros or estimated multipliers would distort comparisons and mislead engineering teams.
   - **Consequence:** Some cells legitimately render `N/A` and `$0.00` instead of optimistic reductions.

---

## Deployment

- **Deployed App URL:** `[Pending — awaiting push of local main commits & Vercel/Render provisioning]`
- **Frontend Target (Vercel Hobby Plan):** Configured via [vercel.json](vercel.json) (repo root) and [client/vercel.json](client/vercel.json) (for `Root Directory = client`). Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`.
- **Backend Target (Render Free Web Service):** Configured via [render.yaml](render.yaml) (`rootDir: server`, `buildCommand: npm install --include=dev && npx prisma generate && npm run build`, `startCommand: sh -c 'if [ -n "$DATABASE_URL" ]; then npx prisma db push --skip-generate || (sleep 5 && npx prisma db push --skip-generate) || echo "WARNING prisma db push failed on boot"; fi && npm run start'`, `healthCheckPath: /api/health`).
- **Free-Tier Limitations:** Render free instances spin down after 15 minutes of inactivity (~30–50s cold start; Axios client timeout set to `60,000ms` to accommodate wakeup). Neon auto-suspends after 5 minutes idle. Groq free tier enforces strict per-minute/per-day rate caps plus our `$5.00/day` guard. Resend free tier allows 3,000 emails/month (100/day); report URLs remain saved and copyable even if email fails.
