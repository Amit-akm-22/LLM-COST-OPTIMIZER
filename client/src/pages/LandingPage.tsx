import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/layout/PageShell';
import { extractApiError, fetchModelsApi } from '../services/api';
import type { CatalogueMetadata } from '../types/optimizer';

const SUPPORTED_PROVIDERS = [
  { name: 'OpenAI', models: 'GPT-5.4 · GPT-5.2 · GPT-5.4 Mini · GPT-4.1' },
  { name: 'Anthropic', models: 'Claude Opus 5.5 · Sonnet 5.5 · Haiku 4.5' },
  { name: 'Google Gemini', models: 'Gemini 3.1 Pro · 3.5 Flash · 3.1 Flash-Lite' },
  { name: 'Mistral', models: 'Mistral Large 4 · Small 4 · Ministral 3 (3B)' },
  { name: 'DeepSeek', models: 'DeepSeek V4 Pro · DeepSeek Flash (V4.1)' },
  { name: 'Groq Open-Weight', models: 'Qwen 3.8 27B · GPT-OSS 120B · 20B · Llama 3.1' },
];

export function LandingPage() {
  const [meta, setMeta] = useState<CatalogueMetadata | null>(null);

  useEffect(() => {
    let active = true;
    fetchModelsApi()
      .then((res) => {
        if (active) {
          setMeta(res.meta);
        }
      })
      .catch((err) => {
        // Non-blocking on Home page; Optimizer handles live API retry banners cleanly
        void extractApiError(err);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <PageShell>
      {/* 1. Full-Viewport Hero Section */}
      <section className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between border-b border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
        <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold text-[#1E40AF] dark:border-blue-800/70 dark:bg-[#1E3A8A]/35 dark:text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
              TokenPilot · Deterministic LLM FinOps
            </div>

            <h1 className="mt-6 text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-5xl lg:text-[52px] lg:leading-[1.1]">
              Understand and Reduce Your LLM API Costs
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-lg">
              Model your monthly token usage, compare verified pricing across six providers, and
              uncover actionable savings across downgrades, prompt caching, batching, and routing.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/optimize"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                Open Optimizer
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex min-h-[48px] items-center rounded-lg border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
              >
                Pricing Data &amp; Methodology
              </Link>
              <Link
                to="/about"
                className="inline-flex min-h-[48px] items-center px-3 py-3 text-sm font-medium text-[#64748B] hover:text-[#2563EB] dark:text-[#94A3B8] dark:hover:text-blue-400"
              >
                About →
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-emerald-400" aria-hidden="true" />
                {meta?.totalEntries ?? 19} verified models across 6 providers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-emerald-400" aria-hidden="true" />
                Zero double-counting math
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-emerald-400" aria-hidden="true" />
                No login required
              </span>
            </div>
          </motion.div>

          {/* Right Featured Blue Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl bg-[#2563EB] p-7 text-white shadow-sm ring-1 ring-[#1E40AF] dark:bg-[#1D4ED8] dark:ring-blue-500/40 sm:p-8">
              <div className="flex items-start justify-between gap-3 border-b border-white/20 pb-4">
                <div>
                  <p className="text-xs font-semibold text-blue-100">TokenPilot Overview</p>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    Verified Cost Engine
                  </h2>
                </div>
                <span className="rounded-md bg-[#1E40AF] px-2.5 py-1 font-mono text-xs font-medium text-blue-100 dark:bg-[#1E3A8A]">
                  {meta?.verifiedDate ?? 'Dec 2026'}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-blue-50">
                Built for founders and engineering teams who want auditable token arithmetic instead
                of spreadsheet guesswork. Describe your traffic or enter exact token volumes cleanly
                in the Optimizer.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3.5 text-xs">
                <div className="rounded-xl bg-[#1E40AF]/70 p-3.5 dark:bg-[#1E3A8A]/75">
                  <p className="font-medium text-blue-100">Model Catalogue</p>
                  <p className="mt-1 text-base font-semibold text-white tabular-nums">
                    6 Providers · {meta?.totalEntries ?? 19} Models
                  </p>
                </div>
                <div className="rounded-xl bg-[#1E40AF]/70 p-3.5 dark:bg-[#1E3A8A]/75">
                  <p className="font-medium text-blue-100">Audit Pipeline</p>
                  <p className="mt-1 text-base font-semibold text-white tabular-nums">
                    6 Disjoint Stages
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-4 text-xs text-blue-100">
                <span>AI intake optional · TypeScript math always</span>
                <Link
                  to="/optimize"
                  className="inline-flex items-center gap-1 font-semibold text-white hover:underline"
                >
                  Start calculating
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Subtle bottom scroll cue marking end of full-height Hero */}
        <div className="flex justify-center pb-6">
          <a
            href="#overview-steps"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-medium text-[#64748B] transition hover:border-blue-300 hover:text-[#2563EB] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#94A3B8] dark:hover:border-blue-700 dark:hover:text-blue-400"
          >
            Scroll to explore how it works
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* 2. Systematic 3-Step Flow (Appears Below Fold After Scrolling) */}
      <section id="overview-steps" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Three Simple Steps to Lower Monthly Spend
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-base">
            Every part of TokenPilot is separated cleanly so inputs, verified pricing, and output
            reports stay easy to read.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: Sparkles,
              title: 'Configure Workloads',
              body: 'Use optional plain-English AI extraction or fill requests/month, input/output tokens, prefix share, and batchable percentage directly.',
            },
            {
              step: '02',
              icon: Cpu,
              title: 'Run Deterministic Math',
              body: 'Evaluates task-compliant model downgrades, cache minimums, batch APIs, and smart routing across disjoint partitions.',
            },
            {
              step: '03',
              icon: Layers,
              title: 'Review Tables & Share',
              body: 'Inspect KPI summary cards, stage-by-stage tables, Top 3 compliant alternatives, and privacy-safe share links.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.step}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#111827]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1E3A8A]/45 dark:text-blue-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    Step {card.step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  {card.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Verified Provider Coverage */}
      <section className="border-t border-[#E2E8F0] bg-white py-14 dark:border-[#1E293B] dark:bg-[#111827] sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Six Verified LLM Provider Ecosystems
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                Transparent USD list pricing tracked directly against official provider docs.
              </p>
            </div>
            <Link
              to="/pricing"
              className="text-sm font-semibold text-[#2563EB] hover:text-[#1E40AF] dark:text-blue-400 dark:hover:text-blue-300"
            >
              Inspect pricing table →
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SUPPORTED_PROVIDERS.map((item) => (
              <div
                key={item.name}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#1E293B] dark:bg-[#0B1220]"
              >
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {item.name}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  {item.models}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Clean Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-blue-200 bg-[#EFF6FF] p-7 dark:border-blue-800/70 dark:bg-[#1E3A8A]/25 md:flex-row md:items-center md:p-8">
          <div className="max-w-2xl">
            <h2 className="text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] sm:text-2xl">
              Ready to audit your monthly LLM spend?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
              Configure one or more workloads in the Optimizer to see exact savings across model
              selection, caching, batching, and smart routing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/optimize"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
            >
              Launch Optimizer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/about"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
            >
              Read About &amp; FAQ
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
