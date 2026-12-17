import { AlertCircle, Check } from 'lucide-react';
import type { ModelComparisonOption } from '../../types/optimizer';
import {
  formatTokenRateUsd,
  formatUsdDetailed,
  isSubCentNonZero,
} from '../../utils/formatters';

export function ModelComparisonTable({
  workloadLabel,
  currentModelId,
  recommendedModelId,
  options,
}: {
  workloadLabel: string;
  currentModelId: string;
  recommendedModelId: string;
  options: ModelComparisonOption[];
}) {
  if (options.length === 0) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#94A3B8]">
        No active models in the verified catalogue satisfied both your context-window size and
        selected task quality tier for <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{workloadLabel}</strong>.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          Top {options.length} Quality-Compliant Alternatives
        </h4>
        <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Ranked by monthly spend using your exact input/output token ratio
        </span>
      </div>

      {/* Desktop / Tablet Spacious Financial Comparison Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827] md:block">
        <table className="w-full min-w-[980px] table-auto border-collapse text-left text-sm">
          <thead className="border-b-2 border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#E2E8F0]">
            <tr>
              <th scope="col" className="w-14 px-3.5 py-3 text-center whitespace-nowrap">
                Rank
              </th>
              <th scope="col" className="min-w-[180px] px-3.5 py-3 whitespace-nowrap">
                Model
              </th>
              <th scope="col" className="px-3.5 py-3 whitespace-nowrap">
                Provider
              </th>
              <th scope="col" className="px-3.5 py-3 whitespace-nowrap">
                Quality Tier
              </th>
              <th scope="col" className="px-3.5 py-3 text-right whitespace-nowrap">
                Input / 1M
              </th>
              <th scope="col" className="px-3.5 py-3 text-right whitespace-nowrap">
                Output / 1M
              </th>
              <th scope="col" className="px-3.5 py-3 text-right whitespace-nowrap">
                Est. Monthly Cost
              </th>
              <th scope="col" className="px-3.5 py-3 text-right whitespace-nowrap">
                Monthly Savings
              </th>
              <th scope="col" className="min-w-[200px] px-3.5 py-3">
                Main Advantage
              </th>
              <th scope="col" className="min-w-[200px] px-3.5 py-3">
                Trade-off
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bg-white text-xs dark:divide-[#1E293B] dark:bg-[#111827] sm:text-sm">
            {options.map((opt, idx) => {
              const isRecommended = opt.modelId === recommendedModelId;
              const isCurrent = opt.modelId === currentModelId;
              const hasSaving =
                opt.costDeltaFromCurrent !== null && opt.costDeltaFromCurrent < -1e-9;
              const isHigher =
                opt.costDeltaFromCurrent !== null && opt.costDeltaFromCurrent > 1e-9;

              return (
                <tr
                  key={opt.modelId}
                  className={
                    isRecommended
                      ? 'border-l-4 border-l-[#2563EB] bg-[#EFF6FF]/70 dark:bg-[#1E3A8A]/25'
                      : 'hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60'
                  }
                >
                  <td className="px-3.5 py-3.5 text-center align-top font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    #{idx + 1}
                  </td>
                  <td className="px-3.5 py-3.5 align-top">
                    <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{opt.displayName}</div>
                    <code className="mt-0.5 block font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {opt.modelId}
                    </code>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {isRecommended && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-[#2563EB] px-2 py-0.5 text-[11px] font-medium text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Recommended
                        </span>
                      )}
                      {isCurrent && (
                        <span className="inline-flex rounded bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-[#0F172A] dark:bg-slate-700 dark:text-[#F8FAFC]">
                          Current
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3.5 py-3.5 align-top font-medium whitespace-nowrap text-[#0F172A] dark:text-[#F8FAFC]">
                    {opt.provider}
                  </td>
                  <td className="px-3.5 py-3.5 align-top whitespace-nowrap">
                    <span className="inline-block rounded-md border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-xs font-medium text-[#0F172A] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#E2E8F0]">
                      {opt.qualityTierLabel}
                    </span>
                  </td>
                  <td className="px-3.5 py-3.5 text-right align-top font-mono whitespace-nowrap text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                    {formatTokenRateUsd(opt.inputPricePerMillion)}
                  </td>
                  <td className="px-3.5 py-3.5 text-right align-top font-mono whitespace-nowrap text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                    {formatTokenRateUsd(opt.outputPricePerMillion)}
                  </td>
                  <td className="px-3.5 py-3.5 text-right align-top whitespace-nowrap tabular-nums">
                    <span className="font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {formatUsdDetailed(opt.estimatedMonthlyCost)}
                    </span>
                    {isSubCentNonZero(opt.estimatedMonthlyCost) && (
                      <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8]">Below $0.01</span>
                    )}
                  </td>
                  <td className="px-3.5 py-3.5 text-right align-top whitespace-nowrap tabular-nums">
                    {isCurrent ? (
                      <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">Baseline</span>
                    ) : hasSaving ? (
                      <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-semibold text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-400 sm:text-sm">
                        {formatUsdDetailed(Math.abs(opt.costDeltaFromCurrent!))}
                      </span>
                    ) : isHigher ? (
                      <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                        +{formatUsdDetailed(opt.costDeltaFromCurrent!)}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">$0.00</span>
                    )}
                  </td>
                  <td className="px-3.5 py-3.5 align-top text-xs leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                    {opt.advantages[0] ?? 'Meets documented quality requirement'}
                  </td>
                  <td className="px-3.5 py-3.5 align-top text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                    {opt.tradeOff}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Comparison Cards (< 768px) */}
      <div className="space-y-3 md:hidden">
        {options.map((opt, idx) => {
          const isRecommended = opt.modelId === recommendedModelId;
          const isCurrent = opt.modelId === currentModelId;
          const hasSaving =
            opt.costDeltaFromCurrent !== null && opt.costDeltaFromCurrent < -1e-9;

          return (
            <div
              key={opt.modelId}
              className={`rounded-xl border p-4 text-xs ${
                isRecommended
                  ? 'border-blue-300 bg-[#EFF6FF]/70 dark:border-blue-700/70 dark:bg-[#1E3A8A]/25'
                  : 'border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-[#2563EB] dark:text-blue-400">Rank #{idx + 1}</span>
                  <h5 className="mt-0.5 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {opt.displayName} · <span className="text-[#64748B] dark:text-[#94A3B8]">{opt.provider}</span>
                  </h5>
                  <code className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">{opt.modelId}</code>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-mono text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {formatUsdDetailed(opt.estimatedMonthlyCost)}
                  </p>
                  {hasSaving && (
                    <p className="font-semibold text-[#16A34A] dark:text-emerald-400">
                      Save {formatUsdDetailed(Math.abs(opt.costDeltaFromCurrent!))}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {isRecommended && (
                  <span className="rounded bg-[#2563EB] px-2 py-0.5 text-[11px] font-medium text-white">
                    Recommended
                  </span>
                )}
                {isCurrent && (
                  <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-[#0F172A] dark:bg-slate-700 dark:text-[#F8FAFC]">
                    Current
                  </span>
                )}
                <span className="rounded border border-[#E2E8F0] bg-white px-2 py-0.5 font-medium text-[#0F172A] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#E2E8F0]">
                  {opt.qualityTierLabel}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[#64748B] dark:bg-slate-800 dark:text-[#94A3B8]">
                  {formatTokenRateUsd(opt.inputPricePerMillion)} /{' '}
                  {formatTokenRateUsd(opt.outputPricePerMillion)} per 1M
                </span>
              </div>
              <p className="mt-2.5 leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                <strong>Advantage:</strong> {opt.advantages[0] ?? 'Task-verified model'}
              </p>
              <p className="mt-1 leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                <strong>Trade-off:</strong> {opt.tradeOff}
              </p>
            </div>
          );
        })}
      </div>

      {options.length < 3 && (
        <div className="flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#94A3B8]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
          <span>
            Showing only {options.length} model{options.length === 1 ? '' : 's'} because no other
            active GA models met both your context-window requirement and selected task quality
            filter.
          </span>
        </div>
      )}
    </div>
  );
}
