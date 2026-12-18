import {
  ArrowRight,
  ChevronDown,
  Cpu,
  Database,
  ExternalLink,
  Layers,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/layout/PageShell';
import { CLIENT_BRANDING, PROJECT_METADATA } from '../config/branding';

const ARCHITECTURE_PILLARS = [
  {
    icon: Cpu,
    title: 'Zero LLM Financial Arithmetic',
    body: 'AI (Groq JSON extraction) is strictly optional and used only to prefill editable workload fields from plain English. All cost math, benchmark gating, and savings figures execute deterministically in TypeScript.',
  },
  {
    icon: Layers,
    title: 'Disjoint 6-Stage Sequential Pipeline',
    body: 'Workloads run sequentially across Baseline, Model Downgrade, Prompt Caching, Batch Processing, Smart Routing, and Assumed Committed Capacity so every token partition is discounted once without overlap.',
  },
  {
    icon: Database,
    title: 'Honest Official Pricing Catalogue',
    body: 'All USD rates per 1M tokens cite official provider pricing URLs and verification dates. Unpublished cache, batch, or Enterprise-gated prices stay null rather than being assumed $0.',
  },
  {
    icon: Lock,
    title: 'Privacy-Safe Sharing & Free-Tier Stack',
    body: 'Inputs stay in browser localStorage while editing. Share links persist workload snapshots to Neon PostgreSQL while stripping emails and company names from public /report/:id views.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Is my workload data stored on a server?',
    a: 'Your workload inputs remain strictly in your browser localStorage while you configure and calculate scenarios. Snapshots are stored in PostgreSQL only when you click Create Shareable URL or Email Me This Report—and public links never expose emails or company details.',
  },
  {
    q: 'How accurate are the token prices?',
    a: 'Every list rate comes directly from official OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq documentation (last checked December 15, 2026) and reflects input/output token splits, cache minimums, and batch exclusions.',
  },
  {
    q: 'How does TokenPilot prevent double-counting savings?',
    a: 'Traffic is partitioned cleanly into real-time vs. async batchable slices and cached-prefix vs. uncached slices, evaluating stages sequentially so the sum of individual lever savings reconciles accurately.',
  },
  {
    q: 'What if Groq AI extraction is unavailable?',
    a: 'You can enter, edit, duplicate, and calculate unlimited workloads manually in the Optimizer without needing an AI API key or internet call to Groq.',
  },
  {
    q: 'Is the 20% committed-capacity discount an actual commercial quote?',
    a: 'No. As specified in the assignment, the 20% committed-capacity stage is clearly marked as a hypothetical scenario assumption applied only after verified list-rate optimizations.',
  },
];

export function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        {/* Header */}
        <section className="flex flex-col justify-between gap-6 border-b border-[#E2E8F0] pb-8 dark:border-[#1E293B] md:flex-row md:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1E40AF] dark:border-blue-800/70 dark:bg-[#1E3A8A]/35 dark:text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
              Project Overview · {CLIENT_BRANDING.sponsorName} Assignment
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              About {CLIENT_BRANDING.productName}
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              {CLIENT_BRANDING.productName} helps developers, startups, and engineering teams measure
              real monthly LLM API expenditure and pinpoint practical, quality-safe ways to lower
              token costs without guesswork.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/optimize"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
            >
              Open Optimizer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex min-h-[42px] items-center rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
            >
              Pricing Data
            </Link>
          </div>
        </section>

        {/* Project Profile & Impact */}
        <section
          aria-labelledby="project-profile-heading"
          className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#111827] sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5 dark:border-[#1E293B]">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: PROJECT_METADATA.accentColor }}
                    aria-hidden="true"
                  />
                  {PROJECT_METADATA.category}
                </span>
                <span className="rounded-full border border-[#E2E8F0] px-2.5 py-0.5 text-[#64748B] dark:border-[#334155] dark:text-[#94A3B8]">
                  {PROJECT_METADATA.year}
                </span>
              </div>
              <h2
                id="project-profile-heading"
                className="mt-2.5 text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                {PROJECT_METADATA.name}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={PROJECT_METADATA.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
              >
                Live App
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={PROJECT_METADATA.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
              >
                GitHub Repo
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Description
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                {PROJECT_METADATA.description}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Impact
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                {PROJECT_METADATA.impact}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-4 dark:border-[#1E293B]">
            <span className="mr-1 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
              Stack:
            </span>
            {PROJECT_METADATA.tech.map((item) => (
              <span
                key={item}
                className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#E2E8F0]"
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* Engineering Pillars */}
        <section aria-labelledby="architecture-pillars-heading" className="space-y-5">
          <div>
            <h2 id="architecture-pillars-heading" className="text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Engineering Principles
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Designed as an auditable FinOps engine with strict separation between optional AI intake
              and deterministic cost calculations.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {ARCHITECTURE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#111827]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1E3A8A]/45 dark:text-blue-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                    {item.body}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-heading" className="space-y-5">
          <div>
            <h2 id="faq-heading" className="text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Clear answers on data privacy, token math, and free-tier architecture.
            </p>
          </div>

          <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white dark:divide-[#1E293B] dark:border-[#1E293B] dark:bg-[#111827]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-5 sm:px-6">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#2563EB] transition-transform duration-150 dark:text-blue-400 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
