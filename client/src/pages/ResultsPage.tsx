import { ArrowLeft, Check, Copy, ExternalLink, Loader2, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/common/ErrorState';
import { PageShell } from '../components/layout/PageShell';
import { ResultsReportView } from '../components/results/ResultsReportView';
import { useWorkloadStore } from '../hooks/useWorkloadStore';
import { createShareReportApi, extractApiError } from '../services/api';

export function ResultsPage() {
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

  if (!lastAnalysis) {
    return (
      <PageShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <h1 className="text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            No Optimization Report Yet
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
            Configure at least one workload card and click Calculate Cost Optimization to generate
            your financial dashboard.
          </p>
          <Link
            to="/optimize"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Open Optimizer
          </Link>
        </div>
      </PageShell>
    );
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
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6 dark:border-[#1E293B]">
          <div>
            <Link
              to="/optimize"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1E40AF] dark:text-blue-400 dark:hover:text-blue-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Edit workloads &amp; scenario toggles
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
              LLM Cost Optimization Report
            </h1>
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Currency: <strong className="text-[#0F172A] dark:text-[#F8FAFC]">USD</strong> · Pricing Snapshot:{' '}
              <code className="font-mono text-[#0F172A] dark:text-[#F8FAFC]">{lastAnalysis.pricingVersion}</code> ·
              Verified {lastAnalysis.verifiedDate}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {publicUrl ? (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-[#EFF6FF] px-3.5 py-2 dark:border-blue-800/70 dark:bg-[#1E3A8A]/35">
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
                  Open Public View
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleShareReport}
                disabled={sharing || workloads.length === 0}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-slate-50 disabled:opacity-60 dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
              >
                {sharing ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                ) : (
                  <Share2 className="h-4 w-4 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                )}
                Create Shareable URL
              </button>
            )}
          </div>
        </header>

        {shareError && <ErrorState title="Could not create shareable report" message={shareError} />}

        <ResultsReportView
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
    </PageShell>
  );
}
