# Unit Economics & Path to $1M ARR (`UNIT_ECONOMICS.md`)

> **Transparency Note:** Every numerical assumption below is explicitly labeled as an assignment modeling assumption, not historical Meterline internal data.

---

## 1. Potential Value of a Converted Meterline Customer

Suppose Meterline targets AI startups spending an average of **$6,000/month ($72,000/year)** on LLM APIs before optimization.
- Using TokenPilot's mid-range optimization profile, suppose a customer captures **45% net reduction** across model routing, caching, batching, and Meterline committed capacity = **$2,700/month ($32,400/year)** in gross customer savings.
- **Contract Pricing Assumption:** Meterline charges either a **15% share of verified savings** OR a **$500/month platform + routing fee** (blended ACV = **$6,000/year**, i.e., **$500/month MRR** per paying customer — keeping ROI >5× for the customer).
- **Gross Margin Assumption:** Pure software routing/control plane + telemetry storage costs roughly **$50/month per customer** (infra + DB + monitoring), yielding **90% gross margin** (**$450/month** gross profit, or **$5,400/year** gross profit per customer).
- **Retention & LTV Assumption:** With **2% monthly logo churn** (average customer lifetime = 50 months, or conservatively capped at **36 months**):
  $$\text{LTV} = \$500 \times 0.90 \times 36 = \$16,200 \text{ gross profit per customer}$$

---

## 2. CAC by Acquisition Channel (Assumptions)

| Channel | Monthly Cost | Expected Paying Customers / Mo | Estimated CAC |
|---|---:|---:|---:|
| **TokenPilot Organic + Content (`Show HN`, technical blogs, share loop)** | $500 (founder/eng time amortized) | 4 | **$125** |
| **Founder-Led Outbound (using TokenPilot audit links)** | $2,000 (SDR/founder outreach) | 4 | **$500** |
| **Paid Search / LinkedIn Retargeting (post-PMF expansion)** | $4,500 | 3 | **$1,500** |
| **Blended Steady-State CAC** | **$7,000** | **11** | **~$636** |

At **$636 blended CAC** and **$16,200 LTV**, $\text{LTV:CAC} \approx 25.5\times$ with a **1.4-month CAC payback period** ($636 / $450 monthly gross profit).

---

## 3. Funnel Conversion Rates (Report $\rightarrow$ Call $\rightarrow$ Paid)

| Funnel Stage | Assumed Conversion Rate | Volume per 1,000 Monthly Calculations |
|---|---|---:|
| Completed TokenPilot Calculations | 100% (baseline) | 1,000 |
| Lead Capture / Saved Report (`email` submitted) | **15%** | 150 leads |
| Qualified High-Spend Leads (`>$1,000/mo` savings CTA) | **30%** of leads | 45 qualified leads |
| Booked Discovery / Architecture Call | **25%** of qualified | ~11 calls |
| Closed-Won Meterline Customer | **25%** of booked calls | **~2.8 paying customers** |

*(Overall calculation-to-customer conversion = $15\% \times 30\% \times 25\% \times 25\% \approx 0.28\%$, or ~1 paying customer per ~355 completed audits.)*

---

## 4. What Must Be True to Reach $1M ARR in 18 Months

Let target ARR = **$1,000,000** ($\approx \$83,333\text{ MRR}$):

- **At $500/mo ACV ($6,000/yr):** Meterline needs **167 active paying customers** ($\frac{1,000,000}{6,000} = 166.7$).
- **Or if moving slightly up-market to $1,000/mo ACV ($12,000/yr, targeting $15k+/mo spend teams):** Meterline needs **84 active paying customers** ($\frac{1,000,000}{12,000} = 83.3$).

### Required Conditions for 167 Customers in 18 Months (Accounting for Churn)
Assuming 2% monthly churn, gross new logos required over 18 months is **~195 customers** (averaging **11 new customers/month** by months 10–18):
1. **Top-of-funnel scale:** TokenPilot + outbound must sustain **~3,500–4,000 completed audits/month** (or pair organic audits with direct outbound targeting Series A/B AI teams so call-to-close scales faster).
2. **High-margin self-serve / semi-assisted onboarding:** Setup time per customer must stay under **2 engineering hours** via drop-in OpenAI-compatible SDK routing.
3. **Zero double-counting credibility:** Engineers only book calls if TokenPilot's numbers survive internal sanity checks; trustworthy math is a prerequisite for the 25% call-booking rate.
