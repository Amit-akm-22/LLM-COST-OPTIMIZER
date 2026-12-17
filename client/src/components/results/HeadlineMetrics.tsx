import { ArrowDownRight, Calendar, DollarSign, Percent, TrendingDown } from 'lucide-react';
import type { OptimizationAnalysisResult } from '../../types/optimizer';
import {
  formatUsd,
  formatUsdDetailed,
  roundsToZeroAtTwoDecimals,
} from '../../utils/formatters';

export function HeadlineMetrics({ analysis }: { analysis: OptimizationAnalysisResult }) {
  const { totals } = analysis;

  const formatSub = (val: number | null, fallback: string) =>
    roundsToZeroAtTwoDecimals(val)
      ? `Below $0.01 (exact: ${formatUsdDetailed(val)})`
      : fallback;

  const cards = [
    {
      label: 'Current Monthly Spend',
      value: formatUsd(totals.currentMonthlyCost),
      sub: formatSub(
        totals.currentMonthlyCost,
        `Baseline USD across ${analysis.workloads.length} workload${analysis.workloads.length === 1 ? '' : 's'}`,
      ),
      icon: DollarSign,
      valueColor: 'text-[#0F172A] dark:text-[#F8FAFC]',
      iconWrap: 'bg-slate-100 text-[#0F172A] dark:bg-[#1E293B] dark:text-[#F8FAFC]',
      borderTint: 'border-[#E2E8F0] dark:border-[#1E293B]',
    },
    {
      label: 'Optimized Monthly Spend',
      value: formatUsd(totals.optimizedMonthlyCost),
      sub: formatSub(totals.optimizedMonthlyCost, 'USD after eligible optimization levers'),
      icon: TrendingDown,
      valueColor: 'text-[#2563EB] dark:text-blue-400',
      iconWrap: 'bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1E3A8A]/45 dark:text-blue-400',
      borderTint: 'border-[#E2E8F0] dark:border-[#1E293B]',
    },
    {
      label: 'Estimated Monthly Savings',
      value: formatUsd(totals.monthlySavings),
      sub: formatSub(totals.monthlySavings, 'Net verified monthly reduction (USD)'),
      icon: ArrowDownRight,
      valueColor: 'text-[#16A34A] dark:text-emerald-400',
      iconWrap: 'bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-400',
      borderTint: 'border-[#E2E8F0] dark:border-[#1E293B]',
    },
    {
      label: 'Percentage Cost Reduction',
      value: `${totals.percentageReduction.toFixed(1)}%`,
      sub: 'Share of current baseline monthly spend',
      icon: Percent,
      valueColor: 'text-[#16A34A] dark:text-emerald-400',
      iconWrap: 'bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-400',
      borderTint: 'border-[#E2E8F0] dark:border-[#1E293B]',
    },
  ];

  return (
    <div className="space-y-4">
      <section
        aria-label="Key monthly financial metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-xl border ${card.borderTint} bg-white p-5 dark:bg-[#111827]`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">{card.label}</h2>
                <span className={`rounded-lg p-2 ${card.iconWrap}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p
                className={`mt-3 text-[28px] leading-tight font-semibold tracking-tight tabular-nums sm:text-[32px] ${card.valueColor}`}
              >
                {card.value}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">{card.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Highlighted Projected Annual Savings Banner */}
      <section
        aria-label="Projected annual savings"
        className="flex flex-col justify-between gap-3 rounded-xl border border-blue-200 bg-[#EFF6FF] px-5 py-4 dark:border-blue-800/70 dark:bg-[#1E3A8A]/30 sm:flex-row sm:items-center sm:px-6"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-white text-[#2563EB] dark:border-blue-800/70 dark:bg-[#111827] dark:text-blue-400">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">Projected Annual Savings</p>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              12-month annualized run-rate savings if traffic and pricing hold steady
              {roundsToZeroAtTwoDecimals(totals.annualSavings)
                ? ` · Below $0.01 (exact: ${formatUsdDetailed(totals.annualSavings)}/yr)`
                : ''}
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[28px] leading-none font-semibold tracking-tight text-[#16A34A] tabular-nums dark:text-emerald-400">
            {formatUsd(totals.annualSavings)}
            <span className="ml-1 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">/ year</span>
          </p>
        </div>
      </section>
    </div>
  );
}
