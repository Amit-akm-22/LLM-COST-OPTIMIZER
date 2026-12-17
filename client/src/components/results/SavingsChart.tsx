import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../hooks/useTheme';
import type { OptimizationAnalysisResult } from '../../types/optimizer';
import { formatUsdDetailed, isSubCentNonZero } from '../../utils/formatters';

const BAR_COLORS = ['#2563EB', '#0284C7', '#0D9488', '#4F46E5', '#16A34A'];

export function SavingsChart({ analysis }: { analysis: OptimizationAnalysisResult }) {
  const { isDark } = useTheme();
  const { savingsByLever } = analysis.totals;

  const data = [
    { name: '1. Model Downgrade', value: savingsByLever.modelDowngrade, key: 'downgrade' },
    { name: '2. Prompt Caching', value: savingsByLever.promptCaching, key: 'caching' },
    { name: '3. Batch Processing', value: savingsByLever.batchPricing, key: 'batch' },
    { name: '4. Smart Routing', value: savingsByLever.smartRouting, key: 'routing' },
    { name: '5. Committed Capacity*', value: savingsByLever.committedCapacity, key: 'committed' },
  ];

  const totalSavings = analysis.totals.monthlySavings;
  const maxValue = Math.max(...data.map((d) => d.value), 0);

  return (
    <section
      aria-labelledby="savings-chart-heading"
      className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1E293B] dark:bg-[#111827] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4 dark:border-[#1E293B]">
        <div>
          <h2 id="savings-chart-heading" className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Monthly Savings by Optimization Lever
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Each lever targets a disjoint segment of your spend. Zero-dollar levers are shown
            explicitly and never fabricated.
          </p>
        </div>
        <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-[#16A34A] tabular-nums dark:bg-emerald-950/60 dark:text-emerald-400">
          Total: {formatUsdDetailed(totalSavings)} / mo
        </span>
      </div>

      <div
        className="mt-5 h-72 w-full"
        role="img"
        aria-label={`Horizontal bar chart showing monthly USD savings across 5 optimization levers totaling ${formatUsdDetailed(totalSavings)}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={data}
            margin={{ top: 8, right: 86, left: 8, bottom: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={isDark ? '#1E293B' : '#E2E8F0'}
              horizontal={false}
            />
            <XAxis
              type="number"
              domain={[0, maxValue > 0 ? maxValue * 1.18 : 1]}
              tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
              axisLine={{ stroke: isDark ? '#1E293B' : '#E2E8F0' }}
              tickLine={false}
              tickFormatter={(val: number) =>
                maxValue < 1 && maxValue > 0 ? `$${val.toFixed(3)}` : `$${val.toLocaleString('en-US')}`
              }
            />
            <YAxis
              type="category"
              dataKey="name"
              width={162}
              tick={{ fill: isDark ? '#E2E8F0' : '#0F172A', fontSize: 12, fontWeight: 500 }}
              axisLine={{ stroke: isDark ? '#1E293B' : '#E2E8F0' }}
              tickLine={false}
            />
            <Tooltip
              formatter={(value: number) => [formatUsdDetailed(value), 'Monthly Savings']}
              cursor={{
                fill: isDark ? 'rgba(30, 41, 59, 0.55)' : 'rgba(226, 232, 240, 0.4)',
              }}
              contentStyle={{
                borderRadius: '10px',
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                color: isDark ? '#F8FAFC' : '#0F172A',
                fontSize: '12px',
                boxShadow: isDark
                  ? '0 8px 24px rgba(0, 0, 0, 0.45)'
                  : '0 4px 12px rgba(15, 23, 42, 0.08)',
              }}
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
              {data.map((entry, idx) => (
                <Cell
                  key={entry.key}
                  fill={
                    entry.value > 0
                      ? BAR_COLORS[idx % BAR_COLORS.length]
                      : isDark
                        ? '#1E293B'
                        : '#E2E8F0'
                  }
                />
              ))}
              <LabelList
                dataKey="value"
                position="right"
                formatter={(val: number) => formatUsdDetailed(val)}
                style={{ fill: isDark ? '#F8FAFC' : '#0F172A', fontSize: 12, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Synchronized breakdown strip */}
      <div className="mt-4 grid gap-2.5 border-t border-[#E2E8F0] pt-4 dark:border-[#1E293B] sm:grid-cols-2 lg:grid-cols-5">
        {data.map((row, idx) => (
          <div
            key={row.key}
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 dark:border-[#1E293B] dark:bg-[#0B1220]"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                style={{
                  backgroundColor:
                    row.value > 0
                      ? BAR_COLORS[idx % BAR_COLORS.length]
                      : isDark
                        ? '#334155'
                        : '#CBD5E1',
                }}
                aria-hidden="true"
              />
              <span className="truncate">{row.name}</span>
            </div>
            <p
              className={`mt-1 text-sm font-semibold tabular-nums ${
                row.value > 0
                  ? 'text-[#0F172A] dark:text-[#F8FAFC]'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              {formatUsdDetailed(row.value)}
            </p>
            {isSubCentNonZero(row.value) && (
              <p className="text-[11px] font-medium text-[#16A34A] dark:text-emerald-400">
                Below $0.01
              </p>
            )}
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
        * {analysis.committedCapacityDisclaimer}
      </p>
    </section>
  );
}
