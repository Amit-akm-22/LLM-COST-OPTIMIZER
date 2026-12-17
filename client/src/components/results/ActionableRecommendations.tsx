import { CheckCircle2, Info } from 'lucide-react';
import type { OptimizationAnalysisResult } from '../../types/optimizer';
import { formatUsdDetailed, isSubCentNonZero } from '../../utils/formatters';

interface RecommendationCardData {
  stepNumber: number;
  title: string;
  savings: number;
  whatToChange: string;
  whyItHelps: string;
  limitation: string;
}

function buildRecommendationCards(analysis: OptimizationAnalysisResult): RecommendationCardData[] {
  const { totals, workloads } = analysis;
  const priced = workloads.filter((w) => !w.hasUnpricedCurrentModel);

  // 1. Model Downgrade
  const downgradeSaving = totals.savingsByLever.modelDowngrade;
  const switchedWorkloads = priced.filter((w) => w.recommendedModelId !== w.currentModelId);
  const downgradeWhat =
    downgradeSaving > 1e-9 && switchedWorkloads.length > 0
      ? switchedWorkloads
          .map((w) => `Move "${w.label}" from ${w.currentModelName} to ${w.recommendedModelName}`)
          .join('; ')
      : 'Keep your current active models across workloads.';
  const downgradeWhy =
    downgradeSaving > 1e-9
      ? 'Selects the lowest-cost active model per workload using your exact input-to-output token mix without violating your selected quality tier.'
      : priced[0]?.leverNotes.downgrade ??
        'Current model selections are already the lowest-cost compliant options or downgrades are disabled.';
  const downgradeLimit = switchedWorkloads.some((w) => w.qualityRequirement !== 'must_stay_frontier')
    ? 'Lower-tier models can reduce reasoning depth vs Frontier; run prompt evals on a 5–10% canary slice before cutover.'
    : 'Frontier capability gate maintained; check context window & rate limits.';

  // 2. Prompt Caching
  const cachingSaving = totals.savingsByLever.promptCaching;
  const cachedWorkloads = priced.filter((w) => w.steps.cachingSavings > 1e-9);
  const cachingReasonFallback =
    priced[0]?.leverNotes.caching ??
    'Selected models have no published cached-input pricing, repeated prefix is 0%, or prefix tokens fall below provider minimums.';
  const cachingWhat =
    cachingSaving > 1e-9
      ? `Enable prefix/context caching on ${cachedWorkloads.map((w) => `${w.recommendedModelName} ("${w.label}")`).join(', ')}.`
      : 'No prompt caching change produces immediate spend savings under current settings.';
  const cachingWhy =
    cachingSaving > 1e-9
      ? 'Reuses static system prompts and shared context at discounted cache-read rates rather than paying full input pricing repeatedly.'
      : cachingReasonFallback;
  const cachingLimit =
    'Calculated using an assumed 85% cache-hit / 15% write-refresh blend and enforces documented minimum token floors (64 to 4,096 tokens).';

  // 3. Batch Processing
  const batchSaving = totals.savingsByLever.batchPricing;
  const batchedWorkloads = priced.filter((w) => w.steps.batchSavings > 1e-9);
  const batchReasonFallback =
    priced[0]?.leverNotes.batch ??
    'Batchable share is 0% or the selected provider/model does not offer an asynchronous Batch API.';
  const batchWhat =
    batchSaving > 1e-9
      ? `Route asynchronous workloads (${batchedWorkloads.map((w) => `"${w.label}" on ${w.recommendedProvider}`).join(', ')}) through official Batch endpoints.`
      : 'No asynchronous Batch API change applies to this workload mix.';
  const batchWhy =
    batchSaving > 1e-9
      ? 'Provider Batch APIs offer ~50% lower token rates for non-urgent workloads that tolerate up to 24-hour completion.'
      : batchReasonFallback;
  const batchLimit =
    'Applied strictly to the async batchable traffic partition without double-counting caching or violating provider non-stacking rules.';

  // 4. Smart Routing
  const routingSaving = totals.savingsByLever.smartRouting;
  const routedWorkloads = priced.filter((w) => w.routingDetail.applied);
  const routingReasonFallback =
    priced[0]?.leverNotes.routing ??
    'No strictly cheaper active candidate satisfies your quality gate under identical pricing conditions.';
  const routingWhat =
    routingSaving > 1e-9
      ? routedWorkloads
          .map(
            (w) =>
              `For "${w.label}", route ${w.routingDetail.routedTrafficSharePercent}% easy real-time traffic to ${w.routingDetail.routedModelName} while keeping ${w.routingDetail.primarySharePercent}% on ${w.routingDetail.primaryModelName}.`,
          )
          .join(' ')
      : 'Keep 100% of real-time traffic on your primary recommended model.';
  const routingWhy =
    routingSaving > 1e-9
      ? 'Evaluates both traffic slices separately on actual input/output token rates, sending only simpler requests to a strictly cheaper compliant model.'
      : routingReasonFallback;
  const routingLimit =
    'Simulated deterministic routing assumes a lightweight classifier/router accurately separates simple vs complex queries.';

  // 5. Committed Capacity
  const committedSaving = totals.savingsByLever.committedCapacity;
  const committedWhat =
    analysis.enableCommittedCapacity && committedSaving > 1e-9
      ? 'Evaluate committed-throughput or enterprise volume agreements on your remaining optimized spend.'
      : 'Hypothetical committed-capacity discount is currently disabled in your scenario.';
  const committedWhy =
    analysis.enableCommittedCapacity && committedSaving > 1e-9
      ? 'Reflects the assignment’s flat 20% discount applied once across remaining post-routing API spend.'
      : 'Enable committed capacity evaluation or aggregate higher monthly volume before negotiating committed-spend discounts.';
  const committedLimit = analysis.committedCapacityDisclaimer;

  return [
    {
      stepNumber: 1,
      title: 'Switch to a cheaper quality-compliant model',
      savings: downgradeSaving,
      whatToChange: downgradeWhat,
      whyItHelps: downgradeWhy,
      limitation: downgradeLimit,
    },
    {
      stepNumber: 2,
      title: 'Enable prompt caching when supported',
      savings: cachingSaving,
      whatToChange: cachingWhat,
      whyItHelps: cachingWhy,
      limitation: cachingLimit,
    },
    {
      stepNumber: 3,
      title: 'Move eligible traffic to batch processing',
      savings: batchSaving,
      whatToChange: batchWhat,
      whyItHelps: batchWhy,
      limitation: batchLimit,
    },
    {
      stepNumber: 4,
      title: 'Apply smart routing when a cheaper eligible model exists',
      savings: routingSaving,
      whatToChange: routingWhat,
      whyItHelps: routingWhy,
      limitation: routingLimit,
    },
    {
      stepNumber: 5,
      title: 'Evaluate committed-capacity discounts',
      savings: committedSaving,
      whatToChange: committedWhat,
      whyItHelps: committedWhy,
      limitation: committedLimit,
    },
  ];
}

export function ActionableRecommendations({ analysis }: { analysis: OptimizationAnalysisResult }) {
  const cards = buildRecommendationCards(analysis);

  return (
    <section aria-labelledby="recommended-actions-heading" className="space-y-4">
      <div>
        <h2 id="recommended-actions-heading" className="text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          Recommended Actions to Reduce Your Costs
        </h2>
        <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
          Prioritized by our 6-stage engine. Levers that cannot lower your spend transparently show
          $0 rather than invented recommendations.
        </p>
      </div>

      <div className="space-y-3.5">
        {cards.map((card) => {
          const hasSavings = card.savings > 1e-9;
          return (
            <article
              key={card.stepNumber}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 transition hover:border-slate-300 dark:border-[#1E293B] dark:bg-[#111827] dark:hover:border-[#334155]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3.5 dark:border-[#1E293B]">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold ${
                      hasSavings
                        ? 'bg-[#EFF6FF] text-[#1E40AF] dark:bg-[#1E3A8A]/50 dark:text-blue-300'
                        : 'bg-slate-100 text-[#64748B] dark:bg-slate-800 dark:text-[#94A3B8]'
                    }`}
                  >
                    {card.stepNumber}
                  </span>
                  <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{card.title}</h3>
                </div>

                {hasSavings ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#16A34A] tabular-nums dark:bg-emerald-950/60 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Est. savings: {formatUsdDetailed(card.savings)}/mo
                    {isSubCentNonZero(card.savings) ? ' (below $0.01)' : ''}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-[#64748B] dark:bg-slate-800 dark:text-[#94A3B8]">
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    No savings available for this optimization.
                  </span>
                )}
              </div>

              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">What to change</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#0F172A] dark:text-[#F8FAFC] sm:text-sm">
                    {card.whatToChange}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    {hasSavings ? 'Why it helps' : 'Why savings are $0'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-sm">
                    {card.whyItHelps}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    Relevant limitation / assumption
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-sm">
                    {card.limitation}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
