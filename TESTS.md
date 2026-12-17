# Automated Test Suite Documentation (`TESTS.md`)

## 1. Testing Strategy

TokenPilot concentrates automated testing on deterministic invariants where silent errors would undermine financial credibility: exact token arithmetic, model ID preservation, provider pricing edge cases (`null` Enterprise pricing, Peak vs. Off-Peak schedules, long-context tiers), non-overlapping discount partitioning, strict schema rejection of malformed LLM/HTTP payloads, public report PII isolation, and shared frontend state integrity.

---

## 2. Test Environment

- **Execution Environment:** Node.js (`v20+`, verified on Node v24.14.0 & GitHub Actions Node 22) running Vitest in the Node test environment (`server/vitest.config.ts`).
- **Isolation Strategy:** Database writes and daily budget tracking use injected in-memory repositories (`MemoryReportRepository`, `createMemoryBudgetStore`), and Groq intake extraction uses mock `GroqClientLike` doubles so tests execute deterministically with zero external API keys or network calls.

---

## 3. Test Framework and Libraries

- **Vitest (`^3.0.9` / `vitest run` v3.2.7):** Runs all unit and integration suites across both `server/` and `client/`.
- **Supertest (`^7.0.0`):** Executes live HTTP route tests against the Express app (`createApp()`) checking request validation, status codes, headers, OG SVGs, and PII redaction.
- **Zod (`^3.24.2`):** Tested directly against valid, boundary, non-finite, and malformed schemas.

---

## 4. How to Run All Tests

Run all server and client suites from the repository root:

```bash
npm run test
```

Run workspace suites individually:

```bash
npm --prefix server run test
npm --prefix client run test
```

*(Watch mode during server development: `npm --prefix server run test:watch`)*

---

## 5. Test Coverage by Module (`37` Total Tests Across `7` Test Files)

### A. Deterministic Cost Engine (`server/tests/optimizer.test.ts` — `16` tests)

| # | Test Name | What It Verifies |
|---:|---|---|
| 1 | `1 & 2 & 3. computes exact 15M input / 5M output tokens and preserves GPT-4.1 baseline ($70.00/mo)` | `10,000 × 1,500 = 15M` input & `10,000 × 500 = 5M` output tokens; preserves exact `gpt-4.1` baseline (`$70.00/mo`) and inferred quality tag. |
| 2 | `4. rejects unknown models rather than silently substituting another model` | Throws `Unknown model ID` error when passed an unlisted model ID instead of substituting. |
| 3 | `5 & 6. produces $0 caching & $0 batch savings at 0% shares and never recommends them as immediate wins` | Verifies `$0` savings at `0%` prefix/batch share, confirms exclusion from `actionableRecommendations`, and verifies explanatory `nonApplicableLevers`. |
| 4 | `7. computes smart routing costs separately across actual primary and routed traffic portions` | Verifies `65% / 35%` agentic routing split and checks `primarySliceCost + routedSliceCost === afterRoutingCost`. |
| 5 | `8. applies the hypothetical 20% Meterline committed capacity discount with explicit disclosure` | Verifies exact `0.80` post-routing factor (`20%` savings) and presence of assignment assumption disclosure. |
| 6 | `9. guarantees no double-counting across overlapping caching, batching, routing, and Groq non-stacking` | Confirms sum of stage savings equals `totalSavings`, tests 75% prefix + 60% batch OpenAI mix, and verifies Groq `gpt-oss-120b` (`$0.33/$0.71/$0.17`) non-stacking intersection. |
| 7 | `selects cheapest eligible model using actual input/output token mix and enforces quality gates` | Proves output-heavy mix chooses `ministral-3-3b`, `must_stay_frontier` stays strictly `score === 3`, and deprecated `gpt-4.1` is excluded from target suggestions. |
| 8 | `enforces caching minimum token thresholds and handles enterprise null pricing + DeepSeek rules` | Verifies Haiku `4,096`-token minimum, `llama-3.1-8b-instant` `null` safety (`$0` savings, unpriced flag), DeepSeek Peak (`2×`) + `$0` batch, and `MODEL_CATALOGUE.length === 19`. |
| 9 | `10. enforces unsupported caching ($0) on Ministral 3 3B and Mistral Small 4` | Verifies `ministral-3-3b` (`cached: null`) yields `$0` caching savings even with `80%` repeated prefix. |
| 10 | `11. Scenario 1: Google Gemini 3.5 Flash ... honors 4,096-token cache min` | Verifies `40,000 × 2,500 = 100M` in (`$150`) + `40,000 × 500 = 20M` out (`$180`) = `$330.00` baseline, `$0` caching below 4,096 tokens, and `6` stage entries. |
| 11 | `12. Scenario 3: produces exactly $0 savings across disabled downgrade, routing, and committed capacity` | Disables optional levers and verifies optimized cost remains exact `$70.00` with `$0` savings. |
| 12 | `13. Scenario 4: equal-priced models (Mistral Small 4 vs DeepSeek Flash) yield $0 routing even with 40% repeated prefix` | Proves identical `$0.15/$0.60` input/output models cannot invent phantom routing savings via cache arbitrage. |
| 13 | `14. Scenario 5: aggregates three multi-provider workloads independently without cross-contamination` | Verifies multi-workload aggregation matches sum of individual Anthropic, Google, and OpenAI analyses cleanly. |
| 14 | `15. 100 req × 100 in / 100 out (GPT-5.4 -> Mistral Small 4, 35% prefix, 25% batch): preserves full sub-cent precision and exact lever reconciliation` | Verifies sub-cent full floating-point precision (`$0.175` baseline, `$0.0075` downgrade, `$0` cache, `$0.0009375` batch savings, `$0.0013125` committed, exact sum reconciliation). |
| 15 | `16. never routes to a more expensive model (e.g., Peak DeepSeek or flagship candidates)` | Guarantees costlier candidates (Peak DeepSeek `$0.30/$1.20`, GPT-5.4) yield `$0` routing savings. |
| 16 | `17. genuinely cheaper routed model produces exact mathematical savings and recalculates committed capacity cleanly` | Verifies DeepSeek V4 Pro $\rightarrow$ DeepSeek Flash `65%/35%` routing (`$85.80 -> $63.12` saving `$22.68`, then `20%` committed `-> $50.496`). |

### B. AI Intake Schema Validation & Budget Guard (`server/tests/aiIntake.test.ts` — `7` tests)

| # | Test Name | What It Verifies |
|---:|---|---|
| 1 | `1. preserves exact GPT-4.1 model and exact 10k x 1500/500 volumes without substituting GPT-5.4` | Valid Groq JSON passes strict validation, preserves `gpt-4.1` & exact counts, flags inferred `qualityRequirement`. |
| 2 | `2. flags unknown models explicitly instead of silently substituting another model` | Unknown models set `isUnknownModel: true`, `modelId: ""`, and emit a clarification prompt. |
| 3 | `3. rejects invalid JSON and unexpected schema fields cleanly` | Invalid JSON syntax and unexpected properties (`inventedPriceUsd`) throw `AiIntakeError`. |
| 4 | `4. enforces hard $5/day AI spend cap and maps rate limits/timeouts cleanly` | Blocks Groq execution with HTTP `429` once `$5.00/day` budget cap is exhausted and maps `429` upstream rate limits cleanly. |
| 5 | `5. extracts explicit repeated-prefix (40%) and batchable (30%) percentages separately from inferred fields` | Verifies explicit percentage preservation (`40%` prefix, `30%` batchable) without marking them inferred. |
| 6 | `6. instructs semantic mapping for repeated system instructions & 24h deferrable requests and preserves decimals/explicit 0%` | Confirms semantic phrases in `INTAKE_SYSTEM_PROMPT`, preserves `37.5%` decimal shares and explicit `0%`. |
| 7 | `7. defaults missing (null) percentages and volumes to 0 cleanly, marks them inferred/unknown, and rejects >100% shares` | Verifies `null` handling into `unknownFields`/`estimatedFields` and rejects out-of-range (`145%`, `-5%`) schema inputs. |

### C. API Validation, Privacy & Lead Capture (`server/tests/apiPrivacy.test.ts` — `4` tests)

| # | Test Name | What It Verifies |
|---:|---|---|
| 1 | `rejects negative values, invalid percentages, missing/unknown model IDs, and provider mismatches` | Supertest HTTP `400` validation across negative requests, `>100%` shares, fake models, provider/model mismatches, `>2500`-char intake, and Zod rejection of `Infinity`/`NaN`. |
| 2 | `protects private lead information on public report endpoints and generates OG SVG` | Verifies zero PII exposure across `GET /api/reports/:publicId`, `/og.svg`, and `/share`; checks non-blocking lead fallback & duplicate email deduplication. |
| 3 | `rejects invalid lead emails and honeypot spam submissions` | Confirms HTTP `400` rejection on malformed email or populated honeypot `website` field. |
| 4 | `persists optimization toggle flags accurately when creating shareable reports` | Verifies disabled downgrade/routing/committed flags persist accurately on `POST /api/reports`. |

### D. Frontend Unit & State Tests (`client/src/` — `10` tests across `4` files)

| File | Tests | What It Verifies |
|---|---:|---|
| `client/src/utils/formatters.test.ts` | 2 | Verifies USD 2-decimal vs 6-decimal sub-cent formatting (`formatUsd`, `formatUsdDetailed`), `isSubCentNonZero`, `roundsToZeroAtTwoDecimals`, token formatting, and `workloadLineClientSchema` / `leadFormSchema`. |
| `client/src/context/ThemeContext.test.ts` | 3 | Verifies Dark Mode default (`'dark'`), `localStorage` recovery/error resilience, invalid theme fallback, and `applyThemeToDocument()` toggling. |
| `client/src/context/WorkloadContext.test.ts` | 2 | Verifies `applyWorkloadPatch()` updates manual token sizes without corrupting request counts and `readJsonStorage()` safely rejects corrupted/non-array `localStorage` data. |
| `client/src/services/api.test.ts` | 3 | Verifies `normalizeApiBaseUrl()` appends `/api` to bare Render origins, HTML SPA rewrite strings (`<!doctype html>...`) are rejected with `VITE_API_BASE_URL` guidance, and missing `models` payloads fail explicitly. |

---

## 6. Actual Test Results (Latest Verified Run)

Executed cleanly via `npm run test` (`vitest run` on both packages):

- **Server (`server/`):** `3` test files passed, **`27 / 27` tests passed**, `0` skipped, `0` failed (`3.19s`).
- **Client (`client/`):** `4` test files passed, **`10 / 10` tests passed**, `0` skipped, `0` failed (`2.42s`).
- **Combined Total:** **`37 / 37` automated tests passing**, plus `npm run typecheck`, `npm run lint`, and `npm run build` passing (`0` errors, `0` warnings).

---

## 7. Known Testing Gaps

- **No DOM / React Component Rendering Tests:** Client Vitest tests execute in Node (`formatters`, Zod schemas, theme helpers, workload patch reducer); UI JSX interactions (`WorkloadLineCard`, `OptimizerWorkspace`, `SavingsChart`) do not yet have `@testing-library/react` jsdom tests or Playwright browser E2E scripts.
- **Database, Groq & Resend Use Test Doubles:** `apiPrivacy.test.ts` and `aiIntake.test.ts` run against `MemoryReportRepository`, `createMemoryBudgetStore`, and mock `GroqClientLike` rather than live Neon PostgreSQL, Groq HTTPS, or Resend HTTPS endpoints. Live database schema push/seed (`PrismaReportRepository`, `PrismaBudgetStore`) and live email dispatch remain to be verified against deployed Render + Neon credentials.
- **No Automated Rate-Limit Burst Tests:** Express rate-limiters (`apiGeneralLimiter`, `aiIntakeLimiter`, `leadCaptureLimiter`) are verified by configuration inspection rather than burst-firing `20+` requests inside Vitest.
