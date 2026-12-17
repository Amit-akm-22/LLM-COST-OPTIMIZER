# Product & Growth Metrics (`METRICS.md`)

> **Instrumentation Status Note:** Current backend storage persists `WorkloadReport`, `WorkloadLine`, `Lead`, and `DailyAiUsage` tables in PostgreSQL. Dedicated analytics event emitters (`workload_created`, `ai_intake_completed`, etc.) listed in Section 3 are specified below as the initial instrumentation plan, not currently wired to an external telemetry sink in source code.

## 1. North Star Metric (Non-DAU)

**Qualified Shareable Optimization Reports Generated per Week (`monthlySavings >= $250/mo`)**

*Why not DAU:* Cost optimization is an episodic decision made ahead of product launches, quarterly planning, or invoice spikes—not a daily habit. Tracking DAU incentivizes noisy UI fluff, whereas weekly reports with substantial identified savings shared internally confirm both calculation credibility and real commercial buyer intent.

## 2. Three Supporting Input Metrics

1. **Workload Calculation Completion Rate:** `%` of `/optimize` sessions that execute `POST /api/optimizer/analyze` (tracks AI intake + manual builder friction).
2. **Report Save / Share Rate:** `%` of calculated analyses persisted via `POST /api/reports` or `POST /api/leads` (tracks trust in breakdown tables and top-3 recommendations).
3. **High-Spend Qualified Lead Conversion Rate:** `%` of reports exceeding `$1,000/month` savings (`ctaTier === 'enterprise_high_savings'`) converting to email submissions (`monthlySpendBand >= $2,500/mo`).

## 3. Initial Event Instrumentation Plan

| Event Name | Trigger Condition | Non-PII Properties Logged |
|---|---|---|
| `workload_created` | User adds/duplicates workload or applies AI drafts | `source` (`manual`\|`ai`\|`preset`), `provider`, `task_type` |
| `ai_intake_completed` | `POST /api/intake/parse` finishes or falls back | `status` (`ok`\|`rate_limited`\|`budget_capped`\|`error`), `draft_count`, `unknown_model_count` |
| `optimization_report_generated` | `POST /api/optimizer/analyze` returns result | `workload_count`, `baseline_band`, `savings_pct_band`, `cta_tier` |
| `share_link_created` | `POST /api/reports` persists snapshot | `public_id`, `workloads_count`, `prefer_same_provider` |
| `lead_submitted` | `POST /api/leads` saves new contact | `monthly_spend_band`, `notify_price_drops`, `has_report` |
| `report_email_sent` | Resend email dispatch completes | `email_sent` (`boolean`), `error_present` (`boolean`) |

*(Note: Never log raw user prompts, email addresses, or company names inside funnel event streams.)*

## 4. Measurement Strategy

Route backend controller hooks (`parseIntake`, `analyze`, `createReport`, `createLead`) to lightweight structured stdout JSON logs (`logEvent`) or an internal Postgres funnel table—requiring zero heavy third-party tracking scripts—and review conversion cohorts weekly on UTC Mondays.

## 5. Change-Direction Threshold (Assumptions)

If across **200+ completed reports**, **Report Save / Share Rate stays `< 8%`** OR **Qualified Lead Conversion stays `< 3%`** (assuming normal top-of-funnel developer traffic), pivot product scope: either engineers distrust benchmark-tier estimates without live prompt output diffs, or teams need direct OpenAI/Anthropic CSV usage-log imports rather than manual/text entry.
