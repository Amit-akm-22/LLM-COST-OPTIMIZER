import { useState } from 'react';
import type { OptimizationAnalysisResult, WorkloadLineInput } from '../../types/optimizer';
import { ActionableRecommendations } from './ActionableRecommendations';
import { AssumptionsNotice } from './AssumptionsNotice';
import { HeadlineMetrics } from './HeadlineMetrics';
import { LeadCaptureCard } from './LeadCaptureCard';
import { MeterlineCta } from './MeterlineCta';
import { SavingsChart } from './SavingsChart';
import { WorkloadBreakdownCard } from './WorkloadBreakdownCard';
import { WorkloadSummaryTable } from './WorkloadSummaryTable';

export function ResultsReportView({
  analysis,
  workloads,
  preferSameProvider,
  enableModelDowngrade,
  enableSmartRouting,
  enableCommittedCapacity,
  existingPublicId,
  onReportCreated,
}: {
  analysis: OptimizationAnalysisResult;
  workloads: WorkloadLineInput[];
  preferSameProvider: boolean;
  enableModelDowngrade: boolean;
  enableSmartRouting: boolean;
  enableCommittedCapacity: boolean;
  existingPublicId: string | null;
  onReportCreated: (publicId: string) => void;
}) {
  const [notifyPriceDrops, setNotifyPriceDrops] = useState(false);

  function jumpToLeadForm(enableNotify = false) {
    if (enableNotify) {
      setNotifyPriceDrops(true);
    }
    document.getElementById('save-report')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="space-y-8">
      {/* 1. 4 Summary KPI Cards + Projected Annual Savings Bar */}
      <HeadlineMetrics analysis={analysis} />

      {/* 2. Executive Portfolio Output Table (Overview Across Workloads) */}
      <WorkloadSummaryTable analysis={analysis} />

      {/* 3. Horizontal Savings Breakdown Chart */}
      <SavingsChart analysis={analysis} />

      {/* 4. Per-Workload Stage Breakdown & Top 3 Alternatives Tables */}
      <section aria-labelledby="workloads-breakdown-heading" className="space-y-5">
        <div>
          <h2 id="workloads-breakdown-heading" className="text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Per-Workload Cost Breakdown &amp; Model Alternatives
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Detailed 6-stage sequential pipeline, routing split, and Top 3 compliant alternatives
            per workload.
          </p>
        </div>
        {analysis.workloads.map((wl) => (
          <WorkloadBreakdownCard
            key={wl.workloadId}
            workload={wl}
            committedCapacityDisclaimer={analysis.committedCapacityDisclaimer}
          />
        ))}
      </section>

      {/* 5. Recommended Actions (1–5) */}
      <ActionableRecommendations analysis={analysis} />

      {/* 6. Collapsible Assumptions & Calculation Methodology */}
      <AssumptionsNotice analysis={analysis} />

      {/* 7. Conditional Meterline CTA */}
      <MeterlineCta
        analysis={analysis}
        onSelectNotifyPriceDrops={() => jumpToLeadForm(true)}
        onJumpToLeadForm={() => jumpToLeadForm(false)}
      />

      {/* 8. Email Capture & Share Link */}
      <LeadCaptureCard
        workloads={workloads}
        preferSameProvider={preferSameProvider}
        enableModelDowngrade={enableModelDowngrade}
        enableSmartRouting={enableSmartRouting}
        enableCommittedCapacity={enableCommittedCapacity}
        existingPublicId={existingPublicId}
        onReportCreated={onReportCreated}
        notifyPriceDropsDefault={notifyPriceDrops}
      />
    </div>
  );
}
