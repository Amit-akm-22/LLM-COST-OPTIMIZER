import { ArrowRight, ExternalLink, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/common/ErrorState';
import { PageShell } from '../components/layout/PageShell';
import { extractApiError, fetchModelsApi } from '../services/api';
import type { CatalogueMetadata, ModelCatalogueItem, ProviderName } from '../types/optimizer';
import { formatTokenRateUsd } from '../utils/formatters';

const PROVIDER_FILTERS: Array<'All' | ProviderName> = [
  'All',
  'OpenAI',
  'Anthropic',
  'Google',
  'Mistral',
  'DeepSeek',
  'Groq',
];

function StatusBadge({ status }: { status: ModelCatalogueItem['pricingStatus'] }) {
  const styles: Record<ModelCatalogueItem['pricingStatus'], { label: string; cls: string }> = {
    active: {
      label: 'Active GA',
      cls: 'bg-emerald-50 text-[#16A34A] border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/60',
    },
    preview: {
      label: 'Preview',
      cls: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200 dark:bg-[#1E3A8A]/40 dark:text-blue-300 dark:border-blue-800/70',
    },
    deprecated: {
      label: 'Deprecated Baseline',
      cls: 'bg-amber-50 text-[#D97706] border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
    },
    enterprise_contact_sales: {
      label: 'Enterprise Only',
      cls: 'bg-slate-100 text-[#64748B] border-[#E2E8F0] dark:bg-slate-800 dark:text-[#94A3B8] dark:border-[#334155]',
    },
  };
  const cfg = styles[status];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function PricingMethodologyPage() {
  const [models, setModels] = useState<ModelCatalogueItem[]>([]);
  const [meta, setMeta] = useState<CatalogueMetadata | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<'All' | ProviderName>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadPricing() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchModelsApi();
      setModels(Array.isArray(res?.models) ? res.models : []);
      setMeta(res?.meta ?? null);
    } catch (err) {
      setModels([]);
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPricing();
  }, []);

  const filteredModels =
    selectedProvider === 'All'
      ? models
      : models.filter((m) => m.provider === selectedProvider);

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-12">
        {/* Page Header */}
        <section className="flex flex-col justify-between gap-5 border-b border-[#E2E8F0] pb-8 dark:border-[#1E293B] md:flex-row md:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1E40AF] dark:border-blue-800/70 dark:bg-[#1E3A8A]/35 dark:text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
              Official Provider Documentation · Verified {meta?.verifiedDate ?? '2026-12-15'}
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              Pricing Data &amp; Calculation Methodology
            </h1>
            <p className="mt-2 text-base leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              TokenPilot calculates every estimate deterministically using verified USD rates per 1
              million tokens. Unpublished or Enterprise-gated prices are preserved strictly as{' '}
              <code className="font-mono text-sm text-[#0F172A] dark:text-[#F8FAFC]">N/A</code>—never invented as zero.
            </p>
          </div>
          <Link
            to="/optimize"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
          >
            Analyze My Workload
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>

        {/* Core Methodology Grid */}
        <section aria-labelledby="methodology-overview-heading" className="space-y-4">
          <div>
            <span className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200">
              Section 1 · Calculation Pipeline
            </span>
            <h2 id="methodology-overview-heading" className="mt-1.5 text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Deterministic 6-Stage Optimization Pipeline
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                num: '1',
                title: 'Exact Token-Mix Baseline',
                desc: 'Calculates monthly input and output token spend separately using exact request volume and model pricing conditions (>200K/>272K context multipliers and DeepSeek Peak/Off-Peak schedules).',
              },
              {
                num: '2',
                title: 'Quality-Gated Model Downgrade',
                desc: 'Evaluates active GA models using your workload’s exact input-to-output ratio and excludes candidates below your selected task quality tier.',
              },
              {
                num: '3',
                title: 'Prompt Caching Eligibility',
                desc: 'Applies caching only when the target model publishes cached-input pricing and repeated prefix tokens meet provider minimums, blending 85% cache hit / 15% write refresh.',
              },
              {
                num: '4',
                title: 'Disjoint Batch Partitioning',
                desc: 'Splits asynchronous and real-time traffic into four mutually exclusive partitions so batch and caching discounts never double-count or violate non-stacking rules.',
              },
              {
                num: '5',
                title: 'Smart Routing Verification',
                desc: 'Evaluates partial real-time routing only when an eligible candidate is strictly cheaper under identical pricing conditions. Equal-priced models always yield $0 savings.',
              },
              {
                num: '6',
                title: 'Committed Capacity (Assumed 20%)',
                desc: 'Applies a flat 20% discount to remaining post-routing spend strictly as an assignment assumption, clearly separated from verified provider list rates.',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1E293B] dark:bg-[#111827]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] font-mono text-xs font-semibold text-[#1E40AF] dark:bg-[#1E3A8A]/50 dark:text-blue-300">
                    {item.num}
                  </span>
                  <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{item.title}</h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Live Pricing Catalogue Table */}
        <section aria-labelledby="verified-catalogue-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200">
                Section 2 · Provider Rates
              </span>
              <h2 id="verified-catalogue-heading" className="mt-1.5 text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Verified Provider Pricing Catalogue
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                All prices in USD per 1,000,000 tokens. Snapshot version{' '}
                <code className="font-mono text-xs text-[#0F172A] dark:text-[#F8FAFC]">
                  {meta?.version ?? '2026-12-15.v2'}
                </code>
                .
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter models by provider">
              {PROVIDER_FILTERS.map((provider) => {
                const active = selectedProvider === provider;
                return (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => setSelectedProvider(provider)}
                    className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#111827] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    {provider}
                  </button>
                );
              })}
            </div>
          </div>

          {error ? (
            <ErrorState title="Could not load verified pricing catalogue" message={error} onRetry={() => void loadPricing()} />
          ) : loading ? (
            <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#111827]">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
              <table className="w-full min-w-[880px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[22%]" />
                  <col className="w-[11%]" />
                  <col className="w-[14%]" />
                  <col className="w-[10%]" />
                  <col className="w-[10%]" />
                  <col className="w-[10%]" />
                  <col className="w-[11%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#94A3B8]">
                  <tr>
                    <th scope="col" className="px-4 py-3">Model &amp; API ID</th>
                    <th scope="col" className="px-4 py-3">Provider</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-4 py-3 text-right">Input / 1M</th>
                    <th scope="col" className="px-4 py-3 text-right">Output / 1M</th>
                    <th scope="col" className="px-4 py-3 text-right">Cached In</th>
                    <th scope="col" className="px-4 py-3 text-right">Batch In</th>
                    <th scope="col" className="px-4 py-3 text-right">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                  {filteredModels.map((m) => (
                    <tr key={m.modelId} className="hover:bg-slate-50/70 dark:hover:bg-[#1E293B]/60">
                      <td className="px-4 py-3 align-top">
                        <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{m.displayName}</div>
                        <code className="mt-0.5 block font-mono text-xs text-[#64748B] dark:text-[#94A3B8] break-all">
                          {m.modelId}
                        </code>
                      </td>
                      <td className="px-4 py-3 align-top text-sm text-[#0F172A] dark:text-[#F8FAFC]">{m.provider}</td>
                      <td className="px-4 py-3 align-top">
                        <StatusBadge status={m.pricingStatus} />
                      </td>
                      <td className="px-4 py-3 text-right align-top font-mono text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                        {formatTokenRateUsd(m.inputPricePerMillion)}
                      </td>
                      <td className="px-4 py-3 text-right align-top font-mono text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                        {formatTokenRateUsd(m.outputPricePerMillion)}
                      </td>
                      <td className="px-4 py-3 text-right align-top font-mono text-sm text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                        {formatTokenRateUsd(m.cachedInputPricePerMillion)}
                      </td>
                      <td className="px-4 py-3 text-right align-top font-mono text-sm text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                        {formatTokenRateUsd(m.batchInputPricePerMillion)}
                      </td>
                      <td className="px-4 py-3 text-right align-top">
                        <a
                          href={m.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1E40AF] dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          Official
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {meta?.knownGaps && meta.knownGaps.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm text-[#0F172A] dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-[#F8FAFC]">
              <p className="font-semibold text-[#D97706] dark:text-amber-300">Honest Catalogue Coverage Notes</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
                {meta.knownGaps.map((gap, i) => (
                  <li key={i}>{gap}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
}
