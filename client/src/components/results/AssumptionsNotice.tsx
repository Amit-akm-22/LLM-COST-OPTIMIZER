import { ChevronDown, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { OptimizationAnalysisResult } from '../../types/optimizer';

export function AssumptionsNotice({
  analysis,
}: {
  analysis: Pick<
    OptimizationAnalysisResult,
    'pricingVersion' | 'verifiedDate' | 'committedCapacityDisclaimer'
  >;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      aria-labelledby="assumptions-methodology-heading"
      className="rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-4 rounded-xl px-5 py-4 text-left transition hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60 sm:px-6"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1E3A8A]/45 dark:text-blue-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="assumptions-methodology-heading"
              className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Assumptions &amp; Calculation Methodology
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Pricing snapshot {analysis.pricingVersion} (checked {analysis.verifiedDate}) · Click
              to inspect exact model, caching, batch, routing, and precision rules
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[#64748B] dark:text-[#94A3B8] transition-transform duration-150 ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-5 dark:border-[#1E293B] dark:bg-[#0B1220] sm:px-6">
          <div className="grid gap-4 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:grid-cols-2">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827]">
              <h3 className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">1. Pricing Snapshot &amp; Precision</h3>
              <p className="mt-1">
                Verified official USD prices per 1M tokens ({analysis.pricingVersion}, last checked{' '}
                {analysis.verifiedDate}). Full floating-point precision is preserved internally
                throughout all stages; summary cards display 2 decimal places while detailed tables
                display up to 6 decimals for values under $0.01.
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827]">
              <h3 className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                2. Model Quality Classification &amp; Limitations
              </h3>
              <p className="mt-1">
                Models are mapped to task capability tiers (Frontier score 3, Strong Mid-tier score
                2, Economical score 1) from Artificial Analysis Index benchmarks and provider docs.
                Selecting <em>Good enough</em> or <em>Cheapest that works</em> allows lower-tier
                models and does not guarantee equivalent Frontier capability on edge-case prompts.
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827]">
              <h3 className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">3. Prompt Caching Assumptions</h3>
              <p className="mt-1">
                Caching discounts apply strictly when the target model publishes cached-input rates
                and repeated prefix tokens meet the provider’s minimum threshold (64 to 4,096
                tokens), blended at an assumed 85% cache hit / 15% cache-write refresh rate.
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827]">
              <h3 className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">4. Batch Processing &amp; Non-Stacking</h3>
              <p className="mt-1">
                Batch pricing applies only to your declared async batchable share on providers with
                published Batch APIs (~50% off; DeepSeek excluded). Overlapping batch and cache
                slices follow explicit provider stacking limits.
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827]">
              <h3 className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">5. Smart Routing Conditions</h3>
              <p className="mt-1">
                Smart routing simulates directing a task-based real-time split (25%–40%) only to
                candidates strictly cheaper on standard input/output pricing under identical pricing
                conditions. Equal-priced alternatives produce $0 routing savings.
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827]">
              <h3 className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                6. Committed Capacity &amp; No Double-Counting
              </h3>
              <p className="mt-1">
                {analysis.committedCapacityDisclaimer} Stages execute sequentially across disjoint
                traffic partitions so every token segment is discounted once and individual lever
                savings reconcile exactly to total monthly savings.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
