import { ArrowRight, Check, Copy, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ErrorState } from '../components/common/ErrorState';
import { PageShell } from '../components/layout/PageShell';
import { ActionableRecommendations } from '../components/results/ActionableRecommendations';
import { AssumptionsNotice } from '../components/results/AssumptionsNotice';
import { HeadlineMetrics } from '../components/results/HeadlineMetrics';
import { SavingsChart } from '../components/results/SavingsChart';
import { WorkloadBreakdownCard } from '../components/results/WorkloadBreakdownCard';
import { WorkloadSummaryTable } from '../components/results/WorkloadSummaryTable';
import { CLIENT_BRANDING } from '../config/branding';
import { extractApiError, fetchPublicReportApi } from '../services/api';
import type { PublicReportDto } from '../types/optimizer';
import { formatUsd } from '../utils/formatters';

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function PublicReportPage() {
  const { publicId } = useParams<{ publicId: string }>();
  const [report, setReport] = useState<PublicReportDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      if (!publicId) {
        setError('Missing public report ID.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPublicReportApi(publicId);
        setReport(data);
      } catch (err) {
        setError(extractApiError(err).message);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [publicId]);

  useEffect(() => {
    if (!report) {
      return;
    }
    const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
    const resolvedOgUrl = apiBase.startsWith('http')
      ? `${apiBase}/reports/${report.publicId}/og.svg`
      : `${window.location.origin}${apiBase}/reports/${report.publicId}/og.svg`;

    const title = `${CLIENT_BRANDING.productName} Report — ${formatUsd(report.totals.monthlySavings)}/mo (${report.totals.percentageReduction.toFixed(1)}%) savings`;
    const description = `Deterministic LLM cost audit across ${report.workloads.length} workload(s).`;

    document.title = title;
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:image', resolvedOgUrl);
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', resolvedOgUrl);
  }, [report]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {loading ? (
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]"
                />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]" />
          </div>
        ) : error || !report ? (
          <div className="mx-auto max-w-xl py-10">
            <ErrorState
              title="Public report unavailable"
              message={error ?? 'This optimization report does not exist or could not be loaded.'}
              action={
                <Link
                  to="/optimize"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Analyze Your Own Stack
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-8">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-6 dark:border-[#1E293B]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1E40AF] dark:border-blue-800/70 dark:bg-[#1E3A8A]/35 dark:text-blue-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                  Privacy-Safe Public Report · No Email or Company Data Shown
                </span>
                <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                  Shared LLM Cost Optimization Report
                </h1>
                <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Report ID: <code className="font-mono text-[#0F172A] dark:text-[#F8FAFC]">{report.publicId}</code> ·
                  Generated{' '}
                  {new Date(report.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}{' '}
                  · Verified Pricing {report.verifiedDate}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50 dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#16A34A] dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                  )}
                  {copied ? 'Link Copied' : 'Copy Share Link'}
                </button>
                <Link
                  to="/optimize"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
                >
                  Analyze Your Own Stack
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </header>

            <HeadlineMetrics analysis={report} />
            <WorkloadSummaryTable analysis={report} />
            <SavingsChart analysis={report} />

            <section aria-labelledby="shared-workloads-heading" className="space-y-5">
              <div>
                <h2 id="shared-workloads-heading" className="text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Per-Workload Cost Breakdown &amp; Alternatives
                </h2>
                <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  Stage progression and benchmark-compliant alternatives computed deterministically.
                </p>
              </div>
              {report.workloads.map((wl) => (
                <WorkloadBreakdownCard
                  key={wl.workloadId}
                  workload={wl}
                  committedCapacityDisclaimer={report.committedCapacityDisclaimer}
                />
              ))}
            </section>

            <ActionableRecommendations analysis={report} />
            <AssumptionsNotice analysis={report} />
          </div>
        )}
      </div>
    </PageShell>
  );
}
