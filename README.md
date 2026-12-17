# TokenPilot — LLM Cost Optimizer

**TokenPilot** helps developers, startup founders, and engineering teams audit how much they spend on LLM APIs each month and identify verified ways to lower costs without breaking quality requirements. Built for the **Meterline Web Development Intern Assignment**, it combines optional plain-English AI intake (Groq + Zod) with a pure deterministic TypeScript cost engine across six providers.

> **Project Status (Local Build Complete — Deployment & Media Pending):**
> - **Deployed App URL:** `[Pending — deploy frontend to Vercel and backend to Render, then paste live URL here]`
> - **Demo Video Link:** `[Pending — record 2–3 minute walkthrough after live deployment]`
> - **Screenshots:** `[Pending — capture 3+ real screenshots from your running app and place in docs/screenshots/]`

---

## Key Capabilities

- **Plain-English AI Intake + Manual Fallback:** Describe workloads naturally (parsed via backend Groq API + strict Zod schema) or enter/edit workload lines manually with `localStorage` persistence.
- **Deterministic Optimization Pipeline:** Computes exact baseline spend, quality-gated model downgrades, prompt caching (with provider token minimums), async batch pricing, smart routing, and an assumed 20% Meterline committed-capacity discount—each individually toggleable and verified against double-counting.
- **Verified 19-Entry Catalogue Across 6 Providers:** 18 USD-priced entries plus 1 Enterprise `null`-priced reference (`llama-3.1-8b-instant`) across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq open-weight models, preserving `null` for unpublished prices (e.g. `mistral-small-4` and `ministral-3-3b` caching) and Peak/Off-Peak conditions.
- **Shareable Privacy-Safe Reports:** Generates unguessable `/report/:publicId` URLs and dynamic Open Graph SVG previews while keeping emails and company names strictly private in PostgreSQL.

---

## Tech Stack (₹0 Free-Tier Budget)

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS v4, React Router, Recharts, Framer Motion, React Hook Form, Zod, Axios, Lucide Icons.
- **Backend:** Node.js, Express, TypeScript, Prisma ORM, Zod, Helmet, CORS, `express-rate-limit`, Groq SDK, Resend SDK.
- **Database:** Neon PostgreSQL Free Tier (`DATABASE_URL`).
- **Testing:** Vitest + Supertest.

---

## Local Installation & Setup

### Prerequisites
- Node.js 20+ (tested on Node v24.14.0)
- npm 10+
- Optional for DB/AI/Email: Free accounts on [Neon](https://neon.tech), [Groq](https://console.groq.com), and [Resend](https://resend.com).

### 1. Install Dependencies
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables
Copy the example env files (never commit real `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

#### Backend (`server/.env`)
| Variable | Required? | Purpose |
|---|---|---|
| `PORT` | Yes (default `4000`) | Express server port |
| `NODE_ENV` | Yes | `development`, `test`, or `production` |
| `CLIENT_ORIGIN` | Yes | Comma-separated CORS origins (e.g., `http://localhost:5173`) |
| `PUBLIC_APP_URL` | Yes | Base URL used in share links & emails |
| `DATABASE_URL` | Required in prod | Neon PostgreSQL SSL connection string |
| `GROQ_API_KEY` | Optional | Groq API key (AI intake returns clean fallback notice if omitted) |
| `GROQ_MODEL` | Yes | Default `openai/gpt-oss-120b` |
| `AI_DAILY_BUDGET_USD` | Yes | Hard daily cap (`5.00` max enforced) |
| `RESEND_API_KEY` | Optional | Resend key for sending report links (reports still save if omitted) |
| `RESEND_FROM_EMAIL` | Optional | Verified sender address |

#### Frontend (`client/.env`)
| Variable | Required? | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | Yes | Backend API base (e.g., `http://localhost:4000/api`) |
| `VITE_APP_NAME` | Optional | Centralized display name (`TokenPilot`) |

### 3. Generate Prisma Client & Migrate Database
```bash
npm run db:generate
# When DATABASE_URL points to your Neon DB:
npm run db:migrate
npm run db:seed
```

### 4. Development & Verification Commands
```bash
npm run dev        # Starts Express API (4000) + Vite client (5173)
npm run typecheck  # Type-checks server and client
npm run lint       # Runs ESLint on server and client
npm run test       # Runs Vitest test suites
npm run build      # Builds server/dist and client/dist
```

---

## Free-Tier Deployment Guide & Limitations

1. **Database (Neon Free Tier):**
   - Create a Neon Postgres project (no credit card required), copy the pooled connection string into `DATABASE_URL`, and run `npx prisma migrate deploy` + `npx prisma db seed`.
   - **Limits:** 1 GB storage/project, 100 CU-hours/month, 5 GB egress/month, **auto-suspends after 5 minutes of inactivity** (first query after idle takes ~1–2s).
2. **Backend (Render Free Web Service):**
   - Connect GitHub repo using `render.yaml` (`rootDir: server`, `buildCommand: npm install --include=dev && npx prisma generate && npm run build`, `startCommand: sh -c 'if [ -n "$DATABASE_URL" ]; then npx prisma db push --skip-generate; fi && npm run start'`).
   - Add your Render env vars: `DATABASE_URL` (Neon pooled URL), `CLIENT_ORIGIN` (your Vercel URL), `PUBLIC_APP_URL` (your Vercel URL), `GROQ_API_KEY` (optional), and `RESEND_API_KEY` (optional).
   - **Limits:** 750 free instance hours/month, 512 MB RAM / 0.1 CPU, **spins down after 15 minutes of inactivity (~60s cold start)**, ephemeral local filesystem (all persistent data lives in Neon).
3. **Frontend (Vercel Hobby Plan):**
   - Import repo (`https://github.com/Amit-akm-22/LLM-COST-OPTIMIZER.git`) directly on Vercel; either set Root Directory to `client` (uses `client/vercel.json`) or keep repo root (uses root `vercel.json`).
   - Set environment variable `VITE_API_BASE_URL` pointing to `https://<your-render-service>.onrender.com/api` cleanly.
   - **Limits:** Non-commercial personal use, 100 GB Fast Data Transfer, 1M CDN requests/month.
4. **AI & Email Free Tiers:**
   - **Groq Free Plan:** Per-model rate limits (~30 RPM, 1,000 RPD, 8,000 TPM, 200,000 TPD baseline on GPT-OSS models) + TokenPilot enforces a hard `$5.00/day` safety cap.
   - **Resend Free Tier:** Up to 3,000 emails/month and 100 emails/day. If exhausted or unconfigured, reports remain saved in Neon with an instant copy-link fallback.

---

## Five Engineering & Product Trade-Offs

1. **Pure TypeScript Cost Engine vs. LLM Calculations:** Kept all math deterministic in `server/src/services/optimizer/` instead of prompting an LLM to compute spend. Guarantees auditability, zero hallucinated numbers, and instant recalculations even when Groq is offline.
2. **Conservative Disjoint Traffic Partitions vs. Naive Multiplicative Discounts:** Modeled caching and batching across four disjoint token slices and enforced provider non-stacking rules rather than multiplying percentages together, preventing inflated savings claims.
3. **Neon PostgreSQL vs. Render Free Postgres:** Render's free PostgreSQL instances expire after 30 days, whereas Neon offers persistent free storage (1 GB, 100 CU-hours/mo) suitable for multi-week review.
4. **Honest Gap Disclosure vs. Fabricating 18 Identical Rows:** DeepSeek only exposes two active text models after retiring `deepseek-chat`/`deepseek-reasoner` in July 2026, and Groq `llama-3.1-8b-instant` uses Enterprise Contact Sales (`null`). We preserved `null` and reported the gap honestly instead of inventing numbers.
5. **Pre-Flight Reserved Daily Budget vs. Post-Hoc Billing Sync:** Since provider usage webhooks aren't instantaneous on free tiers, `dailyBudgetGuard.ts` reserves a conservative 2× buffered estimate before calling Groq and reconciles afterward, prioritizing guaranteed `<$5/day` safety over micro-cent precision.
