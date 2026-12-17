import { ArrowRight, Bell, Building2, CheckCircle2 } from 'lucide-react';
import type { OptimizationAnalysisResult } from '../../types/optimizer';
import { formatUsdDetailed, roundsToZeroAtTwoDecimals } from '../../utils/formatters';

function describeActiveLevers(analysis: OptimizationAnalysisResult): string {
  const { savingsByLever } = analysis.totals;
  const parts: string[] = [];

  if (savingsByLever.modelDowngrade > 1e-9) {
    parts.push(`model switching (${formatUsdDetailed(savingsByLever.modelDowngrade)}/mo)`);
  }
  if (savingsByLever.promptCaching > 1e-9) {
    parts.push(`prompt caching (${formatUsdDetailed(savingsByLever.promptCaching)}/mo)`);
  }
  if (savingsByLever.batchPricing > 1e-9) {
    parts.push(`async batch processing (${formatUsdDetailed(savingsByLever.batchPricing)}/mo)`);
  }
  if (savingsByLever.smartRouting > 1e-9) {
    parts.push(`smart routing (${formatUsdDetailed(savingsByLever.smartRouting)}/mo)`);
  }
  if (savingsByLever.committedCapacity > 1e-9) {
    parts.push(
      `hypothetical 20% committed capacity (${formatUsdDetailed(savingsByLever.committedCapacity)}/mo)`,
    );
  }

  if (parts.length === 0) {
    return 'No active optimization levers reduced spend for this workload configuration.';
  }
  return `Verified savings derive strictly from: ${parts.join(', ')}. Run canary prompt evaluations before switching production traffic.`;
}

export function MeterlineCta({
  analysis,
  onSelectNotifyPriceDrops,
  onJumpToLeadForm,
}: {
  analysis: OptimizationAnalysisResult;
  onSelectNotifyPriceDrops: () => void;
  onJumpToLeadForm: () => void;
}) {
  const { ctaTier, totals } = analysis;

  if (ctaTier === 'enterprise_high_savings') {
    return (
      <section className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-6 dark:border-blue-800/70 dark:bg-[#1E3A8A]/30">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              High-Impact Opportunity ({formatUsdDetailed(totals.monthlySavings)}/mo)
            </span>
            <h2 className="mt-3 text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Meterline can help capture committed-capacity and smart-routing savings at your scale
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
              With more than $1,000/month in potential spend reduction, save your report below to
              review real committed-spend options and production routing rules (the 20% discount shown
              is an assignment hypothesis).
            </p>
          </div>
          <button
            type="button"
            onClick={onJumpToLeadForm}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
          >
            Discuss Committed Capacity
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }

  if (ctaTier === 'already_efficient') {
    return (
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Already Cost-Efficient Stack
            </span>
            <h2 className="mt-2.5 text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Your LLM configuration is already well-sized for current rates
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              With{' '}
              {roundsToZeroAtTwoDecimals(totals.monthlySavings)
                ? `below $0.01/mo (${formatUsdDetailed(totals.monthlySavings)}/mo)`
                : `${formatUsdDetailed(totals.monthlySavings)}/mo`}{' '}
              in estimated monthly delta, aggressive switching isn’t warranted right now. Subscribe
              to alerts if providers reduce prices for your stack.
            </p>
          </div>
          <button
            type="button"
            onClick={onSelectNotifyPriceDrops}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-[#EFF6FF] hover:text-[#1E40AF] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:hover:bg-[#1E3A8A]/40 dark:hover:text-blue-200"
          >
            <Bell className="h-4 w-4 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
            Notify me when prices drop
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#111827]">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Capture {formatUsdDetailed(totals.monthlySavings)}/mo without over-estimating savings
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
            {describeActiveLevers(analysis)}
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpToLeadForm}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 dark:border dark:border-[#334155] dark:bg-[#1E293B] dark:hover:bg-[#334155]"
        >
          Save Report Snapshot
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
