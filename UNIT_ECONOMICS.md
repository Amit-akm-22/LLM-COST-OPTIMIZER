# Unit Economics & Path to $1M ARR (`UNIT_ECONOMICS.md`)

> **Modeling Disclosure:** All financial figures below are explicit assignment planning assumptions, not historical Meterline commercial performance.

## 1. Business Model & Target Customer

TokenPilot operates as a **free self-serve wedge** acquiring qualified leads for Meterline's commercial offering: an enterprise LLM routing gateway paired with committed-capacity API contracts.

- **Target Customer:** AI-native Seed–Series B startups spending an illustrative **$6,000/month ($72,000/year)** pre-optimization across production chat, RAG, extraction, and coding workloads.
- **Assumed Committed-Capacity Impact on Margin:** While TokenPilot models a **hypothetical 20% committed-capacity discount** for the end user on remaining spend, Meterline captures commercial volume aggregation spread (`~25%–28%` wholesale upstream discount from compute partners, yielding a `~5%–8%` capacity spread plus gateway SaaS fee) rather than subsidizing user discounts out of pocket.

## 2. Customer Value, Contract & Margin Assumptions

Suppose an average customer optimizes a `$6,000/month` bill by **45% net** (`$2,700/month` gross spend reduction) using smart routing, caching, batching, and committed capacity:

- **Monthly Customer Revenue (MRR):** `$500 / customer` (illustrative flat gateway fee or ~18.5% share of verified `$2,700` monthly savings).
- **Annual Contract Value (ACV):** $\text{ACV} = \$500 \times 12 = \$6,000\text{ / year}$
- **Cost to Serve & Gross Margin:** Assume `$50/month` per customer for telemetry storage, observability, and proxy routing overhead:
  $$\text{Gross Margin} = \frac{\$500 - \$50}{\$500} = 90\% \quad (\$450/\text{mo gross profit})$$
- **Churn & Customer Lifetime Value (LTV):** Assuming conservative `36-month` capped lifetime (`~2%` monthly churn = 50-month mathematical mean):
  $$\text{LTV} = \text{MRR} \times \text{Gross Margin} \times 36 = \$500 \times 0.90 \times 36 = \$16,200$$

## 3. Acquisition Cost (CAC) by Channel (Assumptions)

| Acquisition Channel | Monthly Investment | Assumed Paying Customers / Mo | Assumed CAC |
|---|---:|---:|---:|
| Organic TokenPilot + Engineering Content (`Show HN`, blogs) | `$500` *(amortized eng time)* | `4` | **`$125`** |
| Founder / Sales Outbound (with `/report/:publicId` audits) | `$2,000` *(tools + SDR time)* | `4` | **`$500`** |
| Targeted Paid Search / Retargeting *(post-PMF)* | `$4,500` | `3` | **`$1,500`** |
| **Blended Steady-State CAC** | **`$7,000`** | **`11`** | **`$636.36`** |

## 4. Funnel Conversion Assumptions (`Report -> Lead -> Call -> Customer`)

- **Lead Conversion Rate (Report $\rightarrow$ Email Lead):** **15%** (150 leads per 1,000 audits).
- **Qualified High-Spend Share ($\ge \$1,000/\text{mo}$ savings tier):** **30%** of leads (45 qualified leads).
- **Call Booking Rate:** **25%** of qualified leads book an architecture call (~11.25 calls).
- **Sales Conversion Rate (Booked Call $\rightarrow$ Closed-Won Customer):** **25%** (~2.81 customers per 1,000 completed audits; **0.281%** end-to-end audit-to-customer conversion).

## 5. Profitability Ratios

- **LTV / CAC Ratio:** $\frac{\$16,200}{\$636.36} \approx \mathbf{25.5\times}$ (healthy buffer even if real-world CAC doubles to `$1,500`, keeping LTV:CAC > `10×`).
- **CAC Payback Period:** $\frac{\text{Blended CAC}}{\text{Monthly Gross Profit}} = \frac{\$636.36}{\$450} \approx \mathbf{1.41\text{ months}}$

## 6. Mathematical Path to $1,000,000 ARR in 18 Months

- **Customers Needed:**
  $$\frac{\$1,000,000\text{ ARR}}{\$6,000\text{ ACV}} = 166.7 \rightarrow \mathbf{167\text{ active paying customers}}\ (\approx \$83,500\text{ MRR})$$
- **Gross Acquisition & Sales Volume Required (Accounting for 2% Monthly Churn):** Retaining 167 active customers at month 18 requires **~195 gross closed-won logos** across 18 months (`~11` new customers/month at run rate). At a `25%` sales close rate and `25%` call booking rate, sales requires **`~780` architecture calls** from **`~3,120` qualified high-spend leads**, requiring roughly **`3,800–4,000` monthly TokenPilot audits** at steady state (or pairing organic audits with higher-ACV `$12,000/yr` enterprise routing contracts cutting target logos to `84`).
