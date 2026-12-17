import type { OptimizationAnalysisResult } from '../../types/optimizer';
import {
  formatCompactTokens,
  formatUsdDetailed,
  isSubCentNonZero,
} from '../../utils/formatters';

export function WorkloadSummaryTable({
  analysis,
}: {
  analysis: Pick<OptimizationAnalysisResult, 'workloads' | 'pricingVersion'>;
}) {
  return (
    <section aria-labelledby="portfolio-output-table-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="portfolio-output-table-heading" className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Workload Output Summary Table
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] sm:text-sm">
            At-a-glance comparison of baseline spend, recommended model, and monthly savings per
            workload.
          </p>
        </div>
        <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
          Pricing: <code className="font-mono text-[#0F172A] dark:text-[#F8FAFC]">{analysis.pricingVersion}</code>
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
        <table className="w-full min-w-[780px] table-auto border-collapse text-left text-sm">
          <thead className="border-b-2 border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#E2E8F0]">
            <tr>
              <th scope="col" className="px-4 py-3">
                Workload
              </th>
              <th scope="col" className="px-4 py-3">
                Current Model
              </th>
              <th scope="col" className="px-4 py-3">
                Recommended Model
              </th>
              <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                Monthly Tokens (In / Out)
              </th>
              <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                Current Spend
              </th>
              <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                Optimized Spend
              </th>
              <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                Monthly Savings
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bg-white text-xs dark:divide-[#1E293B] dark:bg-[#111827] sm:text-sm">
            {analysis.workloads.map((wl) => {
              const saved = wl.steps.totalSavings;
              return (
                <tr key={wl.workloadId} className="transition hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60">
                  <td className="px-4 py-3.5 align-top font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {wl.label}
                  </td>
                  <td className="px-4 py-3.5 align-top text-[#0F172A] dark:text-[#F8FAFC]">
                    <div>
                      {wl.currentProvider} · {wl.currentModelName}
                    </div>
                    <code className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">{wl.currentModelId}</code>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-medium text-[#1E40AF] dark:text-blue-300">
                      {wl.recommendedProvider} · {wl.recommendedModelName}
                    </div>
                    <code className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {wl.recommendedModelId}
                    </code>
                  </td>
                  <td className="px-4 py-3.5 text-right align-top whitespace-nowrap font-mono text-xs text-[#64748B] tabular-nums dark:text-[#94A3B8]">
                    {formatCompactTokens(wl.monthlyInputTokens)} /{' '}
                    {formatCompactTokens(wl.monthlyOutputTokens)}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top whitespace-nowrap font-mono text-[#0F172A] tabular-nums dark:text-[#F8FAFC]">
                    {formatUsdDetailed(wl.steps.baselineCost)}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top whitespace-nowrap font-mono font-semibold text-[#2563EB] tabular-nums dark:text-blue-400">
                    {formatUsdDetailed(wl.steps.afterCommittedCapacityCost)}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top whitespace-nowrap tabular-nums">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 font-mono text-xs font-semibold sm:text-sm ${
                        saved > 0
                          ? 'bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-400'
                          : 'bg-slate-100 text-[#64748B] dark:bg-slate-800 dark:text-[#94A3B8]'
                      }`}
                    >
                      {saved > 0 ? `-${formatUsdDetailed(saved)}` : '$0.00'}
                    </span>
                    {isSubCentNonZero(saved) && (
                      <span className="mt-0.5 block text-[11px] text-[#16A34A] dark:text-emerald-400">
                        Below $0.01
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
