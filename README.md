<div align="center">

<img src="assets/hero-banner.svg" alt="TokenPilot — Meterline LLM Cost Optimizer Animated Banner" width="100%" />

<br />

<img src="client/src/tokenpilot_logo_transparent.png" alt="TokenPilot Logo" width="56" height="56" />

# Meterline LLM Cost Optimizer (**TokenPilot**)

**Deterministic AI Token Audit, Quality-Gated Model Downgrades & Non-Overlapping FinOps Engine**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-2563EB?style=for-the-badge&logo=typescript&logoColor=white)](package.json)
[![React 18 + Vite](https://img.shields.io/badge/React_18-Vite_7-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB)](client/package.json)
[![Express + Prisma](https://img.shields.io/badge/Express-Prisma_6-1E40AF?style=for-the-badge&logo=prisma&logoColor=white)](server/package.json)
[![Vitest 37/37](https://img.shields.io/badge/Vitest-37%2F37_Passing-16A34A?style=for-the-badge&logo=vitest&logoColor=white)](TESTS.md)
[![CI Workflow](https://img.shields.io/badge/GitHub_Actions-CI_Configured-2563EB?style=for-the-badge&logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![Zero Cost Stack](https://img.shields.io/badge/MVP_Budget-%E2%82%B90_Free_Tier-16A34A?style=for-the-badge)](#deployment--%E2%82%B90-free-tier-limitations)

[Live Frontend (Vercel)](https://llm-cost-optimizer-five-liart.vercel.app) · [API Health (Render)](https://llm-cost-optimizer-ifji.onrender.com/api/health) · [Screenshots & Demo](#screenshots--live-demo) · [Quick Start](#installation--quick-start) · [Architecture](ARCHITECTURE.md) · [Pricing Sources](PRICING_SOURCES.md) · [Tests](TESTS.md)

</div>

---

## Project Overview

- **Project:** `TokenPilot — LLM Cost Optimizer` · **Category:** `Full Stack` · **Year:** `2026` · **Accent Color:** `#7EB8F7`
- **Live App:** https://llm-cost-optimizer-five-liart.vercel.app · **GitHub:** https://github.com/Amit-akm-22/LLM-COST-OPTIMIZER
- **Stack:** `React`, `TypeScript`, `Tailwind CSS`, `Node.js`, `Express`, `PostgreSQL`, `Prisma`, `Groq API`

**Description:** TokenPilot helps developers and startups estimate how much they spend on AI APIs each month and find easy ways to lower those bills without hurting output quality. Users can describe their AI usage in plain English or fill in exact token numbers, compare 19 models across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq), and see clear savings from switching models, prompt caching, batch processing, and smart traffic routing.

**Impact:** Built a complete, zero-budget SaaS cost calculator where AI only converts plain-English descriptions into structured fields while deterministic TypeScript logic handles every dollar calculation with zero double-counting. Added shareable report links (with private emails removed), dark/light themes, 37 automated tests, and full live deployment across Vercel, Render, and Neon PostgreSQL.

---

## Visual Architecture Pillars

<table>
  <tr>
    <td width="50%" valign="top">
      <table>
        <tr>
          <td width="88" align="center" valign="middle">
            <img src="assets/icon-3d-ai.svg" alt="3D AI Intake Icon" width="72" height="72" />
          </td>
          <td valign="top">
            <strong>Optional Plain-English AI Intake</strong><br />
            <code>POST /api/intake/parse</code><br />
            Groq extracts workloads into strict Zod-validated JSON (<code>GROQ_RESPONSE_JSON_SCHEMA</code>), marks inferred vs. explicit values, caps daily spend at <code>$5.00/day</code>, and falls back smoothly to manual entry.
          </td>
        </tr>
      </table>
    </td>
    <td width="50%" valign="top">
      <table>
        <tr>
          <td width="88" align="center" valign="middle">
            <img src="assets/icon-3d-providers.svg" alt="3D Model Catalogue Icon" width="72" height="72" />
          </td>
          <td valign="top">
            <strong>6 Providers · 19 Verified Models</strong><br />
            <code>GET /api/models</code><br />
            Audited rates across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq open-weight SKUs—preserving <code>null</code> Enterprise pricing, Peak/Off-Peak rules, and preview/deprecated flags honestly.
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <table>
        <tr>
          <td width="88" align="center" valign="middle">
            <img src="assets/icon-3d-engine.svg" alt="3D Cost Engine Icon" width="72" height="72" />
          </td>
          <td valign="top">
            <strong>4-Slice Deterministic Cost Engine</strong><br />
            <code>POST /api/optimizer/analyze</code><br />
            Models exact monthly I/O token mix, long-context tiers (<code>&gt;272K</code> / <code>&gt;200K</code>), disjoint cache/batch slices, and equal-price-neutral smart routing using full floating-point math.
          </td>
        </tr>
      </table>
    </td>
    <td width="50%" valign="top">
      <table>
        <tr>
          <td width="88" align="center" valign="middle">
            <img src="assets/icon-3d-shield.svg" alt="3D Security and Sharing Icon" width="72" height="72" />
          </td>
          <td valign="top">
            <strong>PII-Safe Sharing &amp; Lead Delivery</strong><br />
            <code>/report/:publicId</code> · <code>/og.svg</code><br />
            Persists reports in Neon PostgreSQL via Prisma, strips emails/company info via <code>sanitizePublicReport()</code>, generates dynamic Open Graph SVGs, and emails links via Resend with copy fallback.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>

---

## Animated 6-Stage Optimization Pipeline

<div align="center">
  <img src="assets/pipeline-flow.svg" alt="TokenPilot Deterministic 6-Stage Sequential Optimization Pipeline" width="100%" />
</div>

| Stage | Module | Deterministic Rule Enforced |
|---:|---|---|
| **1. Baseline Spend** | `pricingResolver.ts` · `costEngine.ts` | Computes `(monthlyInputTokens / 1M) × inputRate + (monthlyOutputTokens / 1M) × outputRate`, applying long-context multipliers and DeepSeek Peak (`2×`) vs. Off-Peak rates cleanly while preserving the exact user-specified model. |
| **2. Model Downgrade** | `downgradeSelector.ts` | Evaluates active GA candidates (`pricingStatus === 'active'`) matching the task's required capability score (`benchmarkTiers.ts`) on the workload's full input/output ratio (respecting `"Keep same provider"` when toggled). |
| **3. Prompt Caching** | `cachingCalculator.ts` | Blends `85%` cached read + `15%` 5-minute write/refresh strictly when `supportsCaching` is true and prefix tokens clear provider minimums (`64`–`4,096` tokens); yields `$0` when unsupported (`null`). |
| **4. Batch Processing** | `batchCalculator.ts` | Computes async vs. real-time pricing across four mutually exclusive input partitions (`realtime/batch × uncached/cached`), honoring Groq's non-stacking rule (`allowsBatchWithCaching: false`) and DeepSeek's lack of Batch API. |
| **5. Smart Routing** | `routingSimulator.ts` | Splits `25%–40%` of real-time non-batch traffic onto a strictly cheaper quality-compliant model and prices both slices independently—returning `$0` when equally priced or costlier. |
| **6. Committed Capacity** | `costEngine.ts` | Models the assignment's hypothetical `20%` discount as an explicit, toggleable post-routing scenario labeled separately from commercial provider offers. |

---

## Main Features (Implemented in Codebase)

- **Multi-Workload Configuration (`client/src/pages/OptimizerPage.tsx`, `WorkloadLineCard.tsx`):** Add, edit, duplicate, remove, or load presets across multiple independent workloads persisted in `localStorage` via shared `WorkloadContext`, paired with Dark/Light mode (`ThemeContext`) and React `ErrorBoundary` protection.
- **AI-Powered Natural-Language Extraction (`POST /api/intake/parse`):** Converts plain-English descriptions into structured JSON drafts via Groq (`GROQ_RESPONSE_JSON_SCHEMA` + `groqExtractionResponseSchema.strict()`), tagging inferred vs. explicit values and requiring user confirmation before loading into the builder.
- **Verified Provider & Model Pricing Catalogue (`GET /api/models`):** Tracks **19 entries** (`18` USD-priced + `1` Enterprise Contact-Sales `null` SKU) across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq (`server/src/data/modelCatalogue.ts`).
- **Per-Workload Analysis & Top-3 Alternatives (`WorkloadBreakdownCard.tsx`, `ModelComparisonTable.tsx`):** Displays sequential 6-stage financial progression tables (rounding summary KPIs to 2 decimals and sub-cent breakdowns to 6 decimals), quality trade-offs, and ranked top-3 quality-compliant alternatives.
- **Email Report Delivery (`POST /api/leads`, `resendService.ts`):** Saves lead metadata in PostgreSQL with honeypot + IP-hash protections and dispatches report links via Resend free tier—returning a copyable link seamlessly even when email sending is unconfigured or capped.
- **Public Shareable Reports (`POST /api/reports`, `GET /api/reports/:publicId`):** Creates persistent unguessable share URLs plus dynamic Open Graph SVG previews (`/api/reports/:publicId/og.svg`) that exclude all lead PII.

---

## Screenshots & Live Demo

- **Live Web App (Vercel):** `https://llm-cost-optimizer-five-liart.vercel.app`
- **Live API Health (Render):** `https://llm-cost-optimizer-ifji.onrender.com/api/health`
- **Demo Video Walkthrough:** `[Pending — paste YouTube / Loom walkthrough link after recording]`

### Manual Screenshot & Animation Assets (`assets/screenshots/`)

Drop your captured UI screenshots and walkthrough GIF directly into **`assets/screenshots/`** using these exact filenames (full instructions in [assets/screenshots/README.md](assets/screenshots/README.md)):

| # | Exact Path & Filename to Add Manually | What to Capture |
|---:|---|---|
| 1 | `assets/screenshots/01-hero-landing.png` | Home hero section & provider summary (`/` on desktop) |
| 2 | `assets/screenshots/02-ai-intake-and-builder.png` | Step 1 plain-English AI intake + Step 2 workload configuration cards (`/optimize`) |
| 3 | `assets/screenshots/03-optimization-report.png` | KPI summary cards, savings chart, 6-stage breakdown table & Top 3 model comparison |
| 4 | `assets/screenshots/04-pricing-methodology.png` | Pricing Data & Methodology matrix (`/pricing`) |
| 5 | `assets/screenshots/05-demo-walkthrough.gif` | *(Optional)* Animated screen-capture walkthrough GIF |

<details>
<summary><strong>Click to copy-paste Markdown embed snippet after dropping images into <code>assets/screenshots/</code></strong></summary>

```markdown
| Landing & AI Intake | Workload Configuration & Report |
|---|---|
| ![Hero Landing](assets/screenshots/01-hero-landing.png) | ![AI Intake & Builder](assets/screenshots/02-ai-intake-and-builder.png) |
| ![Optimization Report](assets/screenshots/03-optimization-report.png) | ![Pricing Methodology](assets/screenshots/04-pricing-methodology.png) |

![TokenPilot Live Walkthrough](assets/screenshots/05-demo-walkthrough.gif)
```

</details>

---

## Architecture & Technology Stack

- **Frontend:** React 18, Vite 7, TypeScript, Tailwind CSS v4, React Router 7, Recharts, Framer Motion, React Hook Form, Zod, Axios (with automatic `/api` URL normalization & JSON payload guards), Lucide React.
- **Backend:** Node.js, Express 4, TypeScript (`tsconfig.build.json` $\rightarrow$ `dist/server.js`), Prisma ORM 6, Zod, Helmet, CORS, `express-rate-limit`, Groq SDK, Resend SDK.
- **Database:** PostgreSQL (Neon Free Tier via Prisma ORM; automatic in-memory fallback for local dev without `DATABASE_URL`).

Read [ARCHITECTURE.md](ARCHITECTURE.md) for the complete system Mermaid flowchart, plain-English data flow, AI cost/latency safeguards, and 10,000 reports/day scaling roadmap.

---

## Installation & Quick Start

### Prerequisites

- **Node.js:** `20+` (verified on Node v24; GitHub Actions runs Node `22`)
- **npm:** `10+`
- **Database (optional locally, required in production):** Free [Neon PostgreSQL](https://neon.tech) URI (`DATABASE_URL`); local `npm run dev` falls back automatically to in-memory storage if omitted.
- **AI / Email (optional):** Free keys for [Groq Console](https://console.groq.com) (`GROQ_API_KEY`) and [Resend](https://resend.com) (`RESEND_API_KEY`).

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Amit-akm-22/LLM-COST-OPTIMIZER.git
cd LLM-COST-OPTIMIZER

npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy the template files (never commit real `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 3. Generate Prisma Client, Push Schema & Seed Catalogue

```bash
npm run db:generate
# When DATABASE_URL in server/.env points to Neon / PostgreSQL:
npm run db:push
npm run db:seed
```

*(Note: `npm run db:migrate` is also defined in [package.json](package.json) for iterative local migrations via `prisma migrate dev`; `server/prisma/` stores `schema.prisma` and `seed.ts` without committed migration folders.)*

### 4. Start Development Servers

Run both backend (`http://localhost:4000`) and frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run each workspace independently:

```bash
npm --prefix server run dev   # Backend Express API (tsx watch, port 4000)
npm --prefix client run dev   # Frontend Vite dev server (port 5173, proxies /api -> 4000)
```

### 5. Verify, Test & Build Production Bundles

```bash
npm run typecheck               # Runs tsc --noEmit (server) and tsc -b (client)
npm run lint                    # Runs ESLint across server and client
npm run test                    # Runs Vitest suites (27 server + 10 client tests)
npm run build                   # Compiles server/dist/server.js and client/dist/
npm --prefix server run start   # Starts production Express server (node dist/server.js)
```

---

## Environment Variables

### Backend (`server/.env`)

| Variable | Required? | Default / Example | Purpose |
|---|---|---|---|
| `PORT` | Optional | `4000` | Express server port (`Render` overrides dynamically). |
| `NODE_ENV` | Optional | `development` | `development`, `test`, or `production`. |
| `CLIENT_ORIGIN` | Yes in prod | `http://localhost:5173` | Comma-separated allowed CORS origins for the frontend. |
| `PUBLIC_APP_URL` | Yes in prod | `http://localhost:5173` | Base web URL used in share links, OG metadata, and Resend emails. |
| `DATABASE_URL` | Required in prod | `postgresql://...?sslmode=require&connect_timeout=30` | Neon PostgreSQL connection string for Prisma ORM (strip `-pooler` & `channel_binding=require` for `db:push`). |
| `GROQ_API_KEY` | Optional | *(empty)* | Backend-only Groq key for plain-English JSON extraction. |
| `GROQ_MODEL` | Optional | `openai/gpt-oss-120b` | Structured-output Groq model identifier. |
| `AI_DAILY_BUDGET_USD` | Optional | `5.00` | Hard daily UTC AI spend cap enforced by `dailyBudgetGuard.ts` (`<= $5.00`). |
| `RESEND_API_KEY` | Optional | *(empty)* | Resend transactional email key for sending saved report links. |
| `RESEND_FROM_EMAIL` | Optional | `TokenPilot <onboarding@resend.dev>` | Verified sender address used in outgoing emails. |

### Frontend (`client/.env`)

| Variable | Required? | Default / Example | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | Yes in prod | `/api` (or `https://<render-app>.onrender.com/api`) | Backend API base URL consumed by Axios (`api.ts`); bare origins auto-append `/api`. |
| `VITE_APP_NAME` | Optional | `TokenPilot` | Centralized UI product title in `client/src/config/branding.ts`. |

---

## Documentation Suite Index

| Document | Purpose |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System overview, Mermaid architecture diagram, data flow, AI cost safeguards & 10K/day scaling |
| [TESTS.md](TESTS.md) | Vitest + Supertest suite inventory (`37/37` tests), commands, results & testing gaps |
| [.github/workflows/ci.yml](.github/workflows/ci.yml) | Automated GitHub Actions workflow (`lint`, `typecheck`, `test`, `build` on `main`) |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Verified 19-model pricing table, source URLs & `2026-12-17` live check notes |
| [MODEL_TIERS.md](MODEL_TIERS.md) | Task-by-task capability scores (`0–3`), quality gates & benchmark sources |
| [PROMPTS.md](PROMPTS.md) | Groq system/user prompts, strict JSON schema, Zod checks & fallback handling |
| [GTM.md](GTM.md) | Zero-ad go-to-market plan for acquiring the first 100 target users |
| [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) | Funnel math, LTV/CAC, and 18-month model toward `$1M ARR` |
| [LANDING_COPY.md](LANDING_COPY.md) | Marketing copy, character-limited hero copy, illustrative example & 5 FAQs |
| [METRICS.md](METRICS.md) | North Star metric, 3 input metrics, planned event schema & pivot threshold |
| [assets/screenshots/README.md](assets/screenshots/README.md) | Drop-in filename guide for manual UI screenshots and demo GIFs |

---

## Technical & Product Decisions (Trade-Offs)

1. **Pure TypeScript Cost Engine vs. LLM Cost Arithmetic:**
   - **Chosen:** Isolated all pricing lookup, baseline math, caching, batching, and routing rules inside `server/src/services/optimizer/`.
   - **Why & Alternative Considered:** Having an LLM calculate token bills risks arithmetic hallucinations, non-deterministic reports, and API latency/spend. Pure TypeScript guarantees repeatable results and functions cleanly even when `GROQ_API_KEY` is absent.
   - **Consequence:** Adding newly released provider pricing requires updating `modelCatalogue.ts`, though saved public reports remain frozen via `PricingSnapshot`.
2. **Disjoint 4-Slice Token Partition vs. Multiplicative Discount Stacking:**
   - **Chosen:** Split traffic into four non-overlapping input slices (`realtime uncached`, `realtime cached`, `batch uncached`, `batch cached`) and enforce `allowsBatchWithCaching` constraints (`batchCalculator.ts`).
   - **Why & Alternative Considered:** Subtracting a cache percentage and then a batch percentage sequentially across total spend double-counts discounts and violates provider rules (e.g., Groq forbids batch+cache stacking).
   - **Consequence:** Total savings can look more conservative than naive calculators, yet `baselineCost - optimizedCost` reconciles identically to `sum(stageSavings)`.
3. **Neon Free Tier vs. Render Managed Postgres (Free 30-Day Expiry):**
   - **Chosen:** Neon PostgreSQL configured via Prisma ORM + [schema.prisma](server/prisma/schema.prisma).
   - **Why & Alternative Considered:** Render deletes free PostgreSQL instances after 30 days, risking dead `/report/:publicId` links during reviews; Neon remains persistent inside its free tier limits.
   - **Consequence:** Neon suspends idle compute after ~5 minutes, so `DATABASE_URL` appends `&connect_timeout=30` to avoid Prisma `P1001` cold-start aborts.
4. **Shared `WorkloadContext` + Passwordless MVP vs. Per-Card State + Mandatory Auth:**
   - **Chosen:** Centralized React `WorkloadProvider` persisted in `localStorage` with zero login barrier.
   - **Why & Alternative Considered:** Local component state caused stale figures after manual edits, and gating initial cost estimates behind authentication sharply increases drop-off.
   - **Consequence:** Teams share saved reports via `/report/:publicId` links rather than user-account dashboards.
5. **Explicit Honest Gap Reporting (`null` / `deprecated` / `preview`) vs. Synthesizing 18 Uniform Rows:**
   - **Chosen:** Preserved `null` for `mistral-small-4` / `ministral-3-3b` caching and `llama-3.1-8b-instant` Contact-Sales pricing, flagged `gpt-4.1` deprecated, and excluded `preview` models from default production recommendations.
   - **Why & Alternative Considered:** Fabricating `$0` prices or unofficial estimates misleads teams comparing production bills.
   - **Consequence:** Unsupported cells intentionally display `N/A` and `$0.00` savings with plain-English explanations.

---

## Deployment & ₹0 Free-Tier Limitations

- **Frontend (Vercel Hobby Plan):** Configured via [vercel.json](vercel.json) (repo root) and [client/vercel.json](client/vercel.json) (`Root Directory = client`, `outputDirectory: "dist"`). Set `VITE_API_BASE_URL=https://llm-cost-optimizer-ifji.onrender.com/api`.
- **Backend (Render Free Web Service):** Configured via [render.yaml](render.yaml) (`rootDir: server`, `buildCommand: npm install --include=dev && npx prisma generate && npm run build`, `startCommand: sh -c 'if [ -n "$DATABASE_URL" ]; then npx prisma db push --skip-generate || (sleep 5 && npx prisma db push --skip-generate) || echo "WARNING prisma db push failed on boot"; fi && npm run start'`, `healthCheckPath: /api/health`). Set `CLIENT_ORIGIN` and `PUBLIC_APP_URL` to your exact Vercel domain.
- **Documented Free-Tier Constraints:**
  - **Render Free Plan:** Spins down after 15 minutes of inactivity (~30–50s cold start; Axios client timeout is set to `60,000ms` to tolerate wakeup).
  - **Neon Free Plan:** Scales compute to idle after ~5 minutes of inactivity (use `&connect_timeout=30` and unpooled hostname for `prisma db push`).
  - **Groq Free Tier:** Enforces per-minute/per-day rate limits plus TokenPilot's transactional `$5.00/day` UTC guard (`dailyBudgetGuard.ts`).
  - **Resend Free Tier:** Allows up to `3,000` emails/month (`100/day`); if exhausted or unconfigured, shareable report URLs still persist cleanly with a copy-link fallback.
