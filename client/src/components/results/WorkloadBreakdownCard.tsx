import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { WorkloadOptimizationResult } from '../../types/optimizer';
import {
  formatQualityLabel,
  formatTaskLabel,
  formatUsdDetailed,
  isSubCentNonZero,
} from '../../utils/formatters';
import { ModelComparisonTable } from './ModelComparisonTable';
import { OptimizationBreakdownTable } from './OptimizationBreakdownTable';

export function WorkloadBreakdownCard({
  workload,
  committedCapacityDisclaimer,
}: {
  workload: WorkloadOptimizationResult;
  committedCapacityDisclaimer?: string;
}) {
  const { steps } = workload;

  const pctSaved =
    steps.baselineCost && steps.baselineCost > 0
      ? ((steps.totalSavings / steps.baselineCost) * 100).toFixed(1)
      : '0.0';

  return (
    <article className="space-y-6 rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1E293B] dark:bg-[#111827] sm:p-6">
      {/* Workload Title + Volume Summary */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4 dark:border-[#1E293B]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{workload.label}</h3>
            <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#E2E8F0]">
              {formatTaskLabel(workload.taskType)}
            </span>
            <span
              className={`rounded-md px-2.5 py-0.5 text-xs font-medium ${
                workload.qualityRequirementInferred
                  ? 'bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300'
                  : 'bg-[#EFF6FF] text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200'
              }`}
            >
              Quality: {formatQualityLabel(workload.qualityRequirement)}
              {workload.qualityRequirementInferred ? ' (AI Inferred)' : ''}
            </span>
          </div>

          <p className="mt-2 text-xs text-[#64748B] dark:text-[#94A3B8] sm:text-sm tabular-nums">
            <strong className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              {workload.requestsPerMonth.toLocaleString('en-US')}
            </strong>{' '}
            requests/mo × ({workload.avgInputTokens.toLocaleString('en-US')} in /{' '}
            {workload.avgOutputTokens.toLocaleString('en-US')} out) ={' '}
            <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {workload.monthlyInputTokens.toLocaleString('en-US')} input tokens
            </strong>{' '}
            ·{' '}
            <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {workload.monthlyOutputTokens.toLocaleString('en-US')} output tokens
            </strong>
          </p>
        </div>

        {workload.hasUnpricedCurrentModel && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            Enterprise Pricing Unavailable
          </span>
        )}
      </div>

      {workload.hasUnpricedCurrentModel ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-[#0F172A] dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-[#F8FAFC]">
          <p className="font-semibold">Enterprise Contact Sales model detected</p>
          <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
            {workload.unpricedReason} Below are the closest quality-compliant models with verified
            public rates so you can inspect monthly run-rate estimates.
          </p>
        </div>
      ) : (
        <>
          {/* Structured 3-card Metric Summary + 2-card Rationale / Quality Grid */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#1E293B] dark:bg-[#0B1220]">
              <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">Current Model</p>
              <p className="mt-1 text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {workload.currentProvider} · {workload.currentModelName}
              </p>
              <code className="mt-0.5 block font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                {workload.currentModelId}
              </code>
              <p className="mt-2 text-sm font-semibold text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                {formatUsdDetailed(steps.baselineCost)} / month
              </p>
            </div>

            <div className="rounded-lg border border-blue-200 bg-[#EFF6FF]/60 p-4 dark:border-blue-800/70 dark:bg-[#1E3A8A]/30">
              <p className="text-xs font-semibold text-[#1E40AF] dark:text-blue-300">Recommended Model</p>
              <p className="mt-1 text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {workload.recommendedProvider} · {workload.recommendedModelName}
              </p>
              <code className="mt-0.5 block font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                {workload.recommendedModelId}
              </code>
              <p className="mt-2 text-sm font-semibold text-[#2563EB] tabular-nums dark:text-blue-400">
                {formatUsdDetailed(steps.afterCommittedCapacityCost)} / month optimized
              </p>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/35">
              <p className="text-xs font-semibold text-[#16A34A] dark:text-emerald-400">Expected Savings</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-[#16A34A] tabular-nums dark:text-emerald-400">
                {formatUsdDetailed(steps.totalSavings)}
                <span className="ml-1 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">/ mo</span>
              </p>
              <p className="mt-1 text-xs font-medium text-[#16A34A] tabular-nums dark:text-emerald-400">
                {pctSaved}% reduction from baseline
                {isSubCentNonZero(steps.totalSavings) ? ' (below $0.01)' : ''}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0B1220]">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                <CheckCircle2 className="h-4 w-4 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                Why This Model?
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                {workload.recommendationReason}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0B1220]">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                <Info className="h-4 w-4 text-[#D97706] dark:text-amber-400" aria-hidden="true" />
                Quality Considerations
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                {workload.qualityTradeOff}
              </p>
            </div>
          </div>

          {/* 7-Column Sequential Optimization Breakdown Table */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Stage-by-Stage Optimization Breakdown
              </h4>
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Sequential calculation prevents overlapping double-counts
              </span>
            </div>

            <OptimizationBreakdownTable
              stages={steps.stageDetails}
              committedCapacityDisclaimer={committedCapacityDisclaimer}
            />
          </div>

          {/* Routing Split Clarity Strip */}
          {workload.routingDetail.applied ? (
            <div className="rounded-xl border border-blue-200 bg-[#EFF6FF]/60 p-4 text-xs dark:border-blue-800/70 dark:bg-[#1E3A8A]/25">
              <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Smart Routing Traffic Split ({workload.routingDetail.primarySharePercent}% Primary /{' '}
                {workload.routingDetail.routedTrafficSharePercent}% Routed)
              </p>
              <p className="mt-1 leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                {workload.routingDetail.reason}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-[#1E293B] dark:bg-[#111827]">
                  <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Primary ({workload.routingDetail.primarySharePercent}%):{' '}
                    {workload.routingDetail.primaryModelName}
                  </span>
                  <p className="mt-1 font-mono text-xs text-[#64748B] tabular-nums dark:text-[#94A3B8]">
                    Portion cost: {formatUsdDetailed(workload.routingDetail.primarySliceCost)}/mo
                  </p>
                </div>
                <div className="rounded-lg border border-blue-200 bg-white p-3 dark:border-blue-800/70 dark:bg-[#111827]">
                  <span className="font-semibold text-[#1E40AF] dark:text-blue-300">
                    Routed Easy ({workload.routingDetail.routedTrafficSharePercent}%):{' '}
                    {workload.routingDetail.routedModelName}
                  </span>
                  <p className="mt-1 font-mono text-xs text-[#64748B] tabular-nums dark:text-[#94A3B8]">
                    Portion cost: {formatUsdDetailed(workload.routingDetail.routedSliceCost)}/mo
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#94A3B8]">
              <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                Smart Routing Split (100% {workload.routingDetail.primaryModelName} / 0% Routed):{' '}
              </strong>
              {workload.routingDetail.reason}
            </div>
          )}
        </>
      )}

      {/* Top 3 Model Alternatives Comparison Table */}
      <ModelComparisonTable
        workloadLabel={workload.label}
        currentModelId={workload.currentModelId}
        recommendedModelId={workload.recommendedModelId ?? ''}
        options={workload.topThreeModels}
      />
    </article>
  );
}
