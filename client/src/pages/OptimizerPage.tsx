import { Check, Copy, ExternalLink, Loader2, Share2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/common/ErrorState';
import { PageShell } from '../components/layout/PageShell';
import { OptimizerWorkspace } from '../components/optimizer/OptimizerWorkspace';
import { ResultsReportView } from '../components/results/ResultsReportView';
import { useWorkloadStore } from '../hooks/useWorkloadStore';
import { createShareReportApi, extractApiError } from '../services/api';
import type { CatalogueMetadata } from '../types/optimizer';

export function OptimizerPage() {
  const intakeRef = useRef<HTMLTextAreaElement>(null);
  const [meta, setMeta] = useState<CatalogueMetadata | null>(null);
  const {
    workloads,
    preferSameProvider,
    enableModelDowngrade,
    enableSmartRouting,
    enableCommittedCapacity,
    lastAnalysis,
    lastPublicId,
    setLastPublicId,
  } = useWorkloadStore();

  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleCalculated() {
    setTimeout(() => {
      document.getElementById('optimizer-results')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  }

  const publicUrl = lastPublicId ? `${window.location.origin}/report/${lastPublicId}` : null;

  async function handleShareReport() {
    if (workloads.length === 0) {
      return;
    }
    setSharing(true);
    setShareError(null);
    try {
      const res = await createShareReportApi({
        workloads,
        preferSameProvider,
        enableModelDowngrade,
        enableSmartRouting,
        enableCommittedCapacity,
      });
      setLastPublicId(res.report.publicId);
    } catch (err) {
      setShareError(extractApiError(err).message);
    } finally {
      setSharing(false);
    }
  }

  async function handleCopyUrl() {
    if (!publicUrl) {
      return;
    }
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <PageShell>
      {/* Compact Workspace Header */}
      <section className="border-b border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-8 sm:px-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              LLM Cost Optimizer
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              Follow Steps 1–3 below: describe or enter your monthly workloads, configure scenario
              toggles, and inspect full financial output tables right here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {meta && (
              <div className="rounded-lg border border-blue-200 bg-[#EFF6FF] px-3.5 py-2 text-xs dark:border-blue-800/70 dark:bg-[#1E3A8A]/35">
                <p className="font-semibold text-[#1E40AF] dark:text-blue-200 tabular-nums">
                  {meta.totalEntries} Models ({meta.pricedEntriesCount} Priced)
                </p>
                <p className="text-[#64748B] dark:text-blue-300/80">
                  Verified {meta.verifiedDate}
                </p>
              </div>
            )}
            <Link
              to="/pricing"
              className="inline-flex min-h-[38px] items-center rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
            >
              Inspect Pricing Table
            </Link>
          </div>
        </div>
      </section>

      {/* Step 1 & Step 2: AI Intake + Structured Workload Builder + Calculate CTA */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <OptimizerWorkspace
          intakeRef={intakeRef}
          navigateOnCalculate={false}
          onCalculatedInline={handleCalculated}
          onMetaLoaded={setMeta}
        />
      </section>

      {/* Step 3: Systematic Output & Calculation Report */}
      {lastAnalysis && (
        <section
          id="optimizer-results"
          aria-labelledby="optimizer-results-heading"
          className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-10 dark:border-[#1E293B] dark:bg-[#090D16] sm:py-12"
        >
          <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5 dark:border-[#1E293B]">
              <div>
                <span className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200">
                  Step 3 · Calculation Output
                </span>
                <h2
                  id="optimizer-results-heading"
                  className="mt-1.5 text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  Optimization Report &amp; Breakdown Tables
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Currency: <strong className="text-[#0F172A] dark:text-[#F8FAFC]">USD</strong> · Snapshot{' '}
                  <code className="font-mono text-[#0F172A] dark:text-[#F8FAFC]">
                    {lastAnalysis.pricingVersion}
                  </code>{' '}
                  · Verified {lastAnalysis.verifiedDate}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {publicUrl ? (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-[#EFF6FF] px-3 py-2 dark:border-blue-800/70 dark:bg-[#1E3A8A]/35">
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:text-[#2563EB] dark:text-blue-300 dark:hover:text-blue-200"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'Link Copied' : 'Copy Share Link'}
                    </button>
                    <span className="text-blue-200 dark:text-blue-700">|</span>
                    <Link
                      to={`/report/${lastPublicId}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] dark:text-[#F8FAFC] dark:hover:text-blue-300"
                    >
                      Open Public Report
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleShareReport}
                    disabled={sharing || workloads.length === 0}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50 disabled:opacity-60 dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
                  >
                    {sharing ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                    ) : (
                      <Share2 className="h-4 w-4 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                    )}
                    Create Shareable URL
                  </button>
                )}

                <Link
                  to="/results"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:border dark:border-[#334155] dark:bg-[#1E293B] dark:hover:bg-[#334155]"
                >
                  Open Fullscreen View
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </header>

            {shareError && (
              <ErrorState title="Could not create shareable report" message={shareError} />
            )}

            <ResultsReportView
              key={lastAnalysis.workloads
                .map(
                  (w) =>
                    `${w.workloadId}:${w.monthlyInputTokens}:${w.monthlyOutputTokens}:${w.steps.afterCommittedCapacityCost ?? 'na'}`,
                )
                .join('|')}
              analysis={lastAnalysis}
              workloads={workloads}
              preferSameProvider={preferSameProvider}
              enableModelDowngrade={enableModelDowngrade}
              enableSmartRouting={enableSmartRouting}
              enableCommittedCapacity={enableCommittedCapacity}
              existingPublicId={lastPublicId}
              onReportCreated={(id) => setLastPublicId(id)}
            />
          </div>
        </section>
      )}
    </PageShell>
  );
}
