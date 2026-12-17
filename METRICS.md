# Product & Growth Metrics (`METRICS.md`)

Because TokenPilot is an episodic financial audit and lead-generation tool—engineering teams may only run a cost audit once a quarter or ahead of a major launch—**Daily Active Users (DAU) is the wrong North Star**. Optimizing for DAU would encourage noisy notifications or chat bloat rather than helping teams ship cheaper LLM architectures.

---

## 1. North Star Metric

**Qualified Shareable Audits Generated per Week (with Verified ≥ $250/mo Addressable Savings)**

*Why this metric:* A calculation followed by saving/sharing a `/report/:publicId` URL proves two things simultaneously: (1) the user trusted the deterministic numbers enough to circulate them with teammates or leadership, and (2) the workload represents real production spend rather than idle toy testing.

---

## 2. Three Input Metrics

1. **Workload Intake Completion Rate (`% of /optimize visitors who run analyze`):** Measures whether plain-English AI extraction + manual form UX gets teams through token estimation without friction.
2. **Report Save / Share Rate (`% of completed results saved via /api/reports or email`):** Measures whether the results dashboard, top-3 comparisons, and Recharts breakdown feel credible enough to keep and share.
3. **High-Savings Lead Conversion Rate (`% of >$1,000/mo audits converting to booked Meterline call`):** Measures how effectively the primary Meterline value proposition turns high-spend auditors into commercial pipeline.

---

## 3. What to Instrument First

Before building fancy analytics dashboards, instrument **four server-side funnel events** (zero third-party tracking bloat):
1. `intake_parsed` (AI success vs. manual fallback triggered, so we catch Groq rate limits or prompt regressions immediately).
2. `analysis_completed` (anonymized provider mix, total baseline spend bucket, total savings bucket, `ctaTier` — never logging prompt text or PII).
3. `report_shared` (`publicId` created).
4. `lead_captured` (`monthlySpendBand`, `notifyPriceDrops`, `emailSent` success/failure).

---

## 4. Pivot / Direction-Change Metric

If **`Report Save / Share Rate` stays below 8% across 200+ completed analyses** (or **`intake_parsed` $\rightarrow$ `analysis_completed` drops below 40%**), we should pivot product direction: specifically, engineers either find manual token estimation too tedious (requiring direct CSV/OpenAI usage-export log upload instead of manual guesses) or distrust generic benchmark tiers (requiring side-by-side sample prompt output quality previews).
