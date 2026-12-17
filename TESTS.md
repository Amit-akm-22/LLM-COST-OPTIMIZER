# Automated Test Documentation (`TESTS.md`)

TokenPilot uses **Vitest** and **Supertest** (`29` automated test cases total: `16` in `optimizer.test.ts`, `7` in `aiIntake.test.ts`, `4` in `apiPrivacy.test.ts`, `2` in `formatters.test.ts`) to verify the deterministic cost optimization engine, AI intake schema enforcement, daily `$5/day` budget guard, public report privacy, lead validation, and client formatters.

---

## How to Run Tests

From the repository root:

```bash
npm run test
```

Or run each workspace individually:

```bash
npm --prefix server run test
npm --prefix client run test
```

---

## Test Inventory

### 1. Deterministic Cost Engine Regression Suite (`server/tests/optimizer.test.ts`)

| # | Test Name | What It Covers |
|---:|---|---|
| 1–3 | `computes exact 15M input / 5M output tokens and preserves GPT-4.1 baseline ($70.00/mo)` | Verifies `10,000 × 1,500 = 15,000,000` input tokens, `10,000 × 500 = 5,000,000` output tokens, exact `gpt-4.1` baseline (`$70.00/mo`), and inferred quality tracking. |
| 4 | `rejects unknown models rather than silently substituting another model` | Proves `analyzeWorkloads` throws `Unknown model ID` when given an unverified/unmatched model. |
| 5–6 | `produces $0 caching & $0 batch savings at 0% shares and never recommends them as immediate wins` | Verifies `$0` caching/batch savings at `0%` shares, verifies `actionableRecommendations` omits both, and verifies `nonApplicableLevers` explains why. |
| 7 | `computes smart routing costs separately across actual primary and routed traffic portions` | Verifies `primarySharePercent + routedTrafficSharePercent = 100` (`65% / 35%`) and `primarySliceCost + routedSliceCost === afterRoutingCost`. |
| 8 | `applies the hypothetical 20% Meterline committed capacity discount with explicit disclosure` | Confirms `0.80` multiplier and assignment assumption disclaimer text. |
| 9 | `guarantees no double-counting across overlapping caching, batching, routing, and Groq non-stacking` | Proves exact lever sum reconciliation and verifies Groq non-stacking (`openai/gpt-oss-120b` at `$0.33/$0.71/$0.17`). |
| 10 | `selects cheapest eligible model using actual input/output token mix and enforces quality gates` | Proves output-heavy mix chooses `ministral-3-3b`, `must_stay_frontier` stays strictly `score === 3`, and deprecated `gpt-4.1` is never recommended as a target. |
| 11 | `enforces caching minimum token thresholds and handles enterprise null pricing + DeepSeek rules` | Verifies Haiku `4,096`-token minimum, `llama-3.1-8b-instant` `null` safety, DeepSeek peak rates (`2×`) + `$0` batch, and all 19 catalogue entries. |
| 12 | `10. enforces unsupported caching ($0) on Ministral 3 3B and Mistral Small 4` | Proves `ministral-3-3b` (`cached: null` per official Mistral table) produces exact `$0` caching savings. |
| 13 | `11. Scenario 1: Google Gemini 3.5 Flash ... honors 4,096-token cache min` | Verifies `40,000 × 2,500 = 100M` in, `40,000 × 500 = 20M` out (`$330.00` baseline) and `$0` caching below 4,096-token floor (`1,000` prefix). |
| 14 | `12. Scenario 3: produces exactly $0 savings across disabled downgrade, routing, and committed capacity` | Verifies toggleable lever isolation yields exact `$70.00` optimized cost and `$0` savings. |
| 15 | `13. Scenario 4: equal-priced models (Mistral Small 4 vs DeepSeek Flash) yield $0 routing even with 40% repeated prefix` | Proves equal `$0.15/$0.60` models never invent routing savings via unmatched cache arbitrage. |
| 16 | `14. Scenario 5: aggregates three multi-provider workloads independently without cross-contamination` | Verifies Anthropic, Google, and OpenAI workloads aggregate cleanly without cross-workload bleed. |
| 17 | `15. 100 req × 100 in / 100 out (GPT-5.4 -> Mistral Small 4, 35% prefix, 25% batch): preserves full sub-cent precision and exact lever reconciliation` | Verifies `$0.175` baseline, `$0.0075` downgrade, `$0` caching (`null` rate), `$0.0009375` batch savings, `$0.0013125` committed discount, and exact reconciliation. |
| 18 | `16. never routes to a more expensive model (e.g., Peak DeepSeek or flagship candidates)` | Guarantees more expensive targets (Peak DeepSeek `$0.30/$1.20`, GPT-5.4) produce `$0` routing savings and are never recommended. |
| 19 | `17. genuinely cheaper routed model produces exact mathematical savings and recalculates committed capacity cleanly` | Proves `DeepSeek V4 Pro -> DeepSeek Flash` `65%/35%` routing saves exact `$22.68` (`$63.12` post-routing $\rightarrow$ `$50.496` post-20% committed) with total reconciliations. |

### 2. AI Intake & Budget Protection (`server/tests/aiIntake.test.ts`)

| # | Test Name | What It Covers |
|---:|---|---|
| 17 | `1. preserves exact GPT-4.1 model and exact 10k x 1500/500 volumes without substituting GPT-5.4` | Verifies Groq extraction preserves `gpt-4.1`, `10,000`, `1,500`, `500`, and marks inferred `qualityRequirement`. |
| 18 | `2. flags unknown models explicitly instead of silently substituting another model` | Proves unlisted models return `isUnknownModel: true`, `modelId: ""`, and an explicit user selection prompt. |
| 19 | `3. rejects invalid JSON and unexpected schema fields cleanly` | Rejects malformed JSON and unexpected LLM-injected properties (`inventedPriceUsd`). |
| 20 | `4. enforces hard $5/day AI spend cap and maps rate limits/timeouts cleanly` | Confirms `DAILY_BUDGET_EXCEEDED` `429` blocks calls at `$5.00/day` and maps upstream rate limits cleanly. |
| 21 | `5. extracts explicit repeated-prefix (40%) and batchable (30%) percentages separately from inferred fields` | Verifies exact `40%` / `30%` preservation and clean separation of `explicitFields` vs `estimatedFields`. |
| 22 | `6. instructs semantic mapping for repeated system instructions & 24h deferrable requests and preserves decimals/explicit 0%` | Verifies prompt mapping phrases, decimal `%` preservation (`37.5%`), and explicit `0%` handling. |
| 23 | `7. defaults missing (null) percentages and volumes to 0 cleanly, marks them inferred/unknown, and rejects >100% shares` | Confirms `null` defaults to `0` inside `estimatedFields`/`unknownFields` and Zod rejects out-of-range percentages. |

### 3. API Validation, Privacy & Lead Capture (`server/tests/apiPrivacy.test.ts`)

| # | Test Name | What It Covers |
|---:|---|---|
| 21 | `rejects negative values, invalid percentages, missing/unknown model IDs, and provider mismatches` | Validates Supertest `400` responses for negative, non-finite (`Infinity`), out-of-range, `>2,500`-char intake, or mismatched inputs. |
| 22 | `protects private lead information on public report endpoints and generates OG SVG` | Verifies email/company/IP never appear in `GET /api/reports/:publicId`, `/og.svg`, or `/share`, and tests non-blocking email fallback + deduplication. |
| 23 | `rejects invalid lead emails and honeypot spam submissions` | Confirms `400` rejection on malformed email or populated honeypot field. |
| 24 | `persists optimization toggle flags accurately when creating shareable reports` | Confirms disabled optimization levers persist and report `$0` savings via `POST /api/reports`. |

### 4. Client Formatters & Validation (`client/src/utils/formatters.test.ts`)

| # | Test Name | What It Covers |
|---:|---|---|
| 25 | `formats USD values, token rates, and compact tokens safely` | Verifies `$`, `Unavailable`, `N/A`, and `M` formatting. |
| 26 | `validates workload lines and lead forms with Zod` | Verifies client-side Zod form validation and 2- vs 6-decimal sub-cent formatting (`formatUsd` vs `formatUsdDetailed`). |
