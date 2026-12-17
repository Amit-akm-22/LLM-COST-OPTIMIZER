import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useState } from 'react';
import { extractApiError, parsePlainEnglishIntakeApi } from '../../services/api';
import type { IntakeParseResponse, ParsedWorkloadDraft } from '../../types/optimizer';

const EXAMPLE_PROMPTS = [
  {
    label: 'Chatbot (GPT-4.1 · 40% prefix · 30% batch)',
    text: 'I have a customer support chatbot handling 10,000 requests per month using GPT-4.1. Each request uses 1,500 input tokens and 500 output tokens, with 40% repeated system instructions and 30% of requests able to wait up to 24 hours.',
  },
  {
    label: 'Multi-workload (Gemini Flash + Claude Opus)',
    text: 'We summarize 85,000 call transcripts a month on Gemini 3.5 Flash (~4,000 input, 400 output tokens, 80% batchable overnight) and run a multi-step coding assistant on Claude Opus 5.5 for 15,000 sessions/month (~6,000 input, 1,200 output tokens, 50% repeated prefix).',
  },
];

export function PlainEnglishIntake({
  existingWorkloadCount,
  onReplaceWithDrafts,
  onAppendDrafts,
  onPendingChange,
  textareaRef,
}: {
  existingWorkloadCount: number;
  onReplaceWithDrafts: (drafts: ParsedWorkloadDraft[]) => void;
  onAppendDrafts: (drafts: ParsedWorkloadDraft[]) => void;
  onPendingChange?: (hasPending: boolean) => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement>;
}) {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IntakeParseResponse | null>(null);

  async function handleExtract() {
    const trimmed = description.trim();
    if (trimmed.length < 10) {
      setError(
        'Please write at least 10 characters describing your workload, or use the manual workload builder below.',
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await parsePlainEnglishIntakeApi(trimmed);
      setResult(response);
      onPendingChange?.(true);
    } catch (err) {
      const parsedErr = extractApiError(err);
      setError(parsedErr.message);
    } finally {
      setLoading(false);
    }
  }

  function handleApply(mode: 'replace' | 'append') {
    if (!result?.workloads.length) {
      return;
    }
    if (mode === 'replace') {
      onReplaceWithDrafts(result.workloads);
    } else {
      onAppendDrafts(result.workloads);
    }
    setResult(null);
    onPendingChange?.(false);
  }

  return (
    <section
      aria-labelledby="ai-intake-heading"
      className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1E293B] dark:bg-[#111827]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200">
            <Sparkles className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
            Step 1 · Optional AI Intake
          </span>
          <h2 id="ai-intake-heading" className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC] sm:text-lg">
            Describe Your AI Workload
          </h2>
          <span className="inline-flex items-center gap-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <Cpu className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
            AI extracts fields only · deterministic engine computes all costs
          </span>
        </div>

        {result?.budgetStatus && (
          <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#64748B] tabular-nums dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#94A3B8]">
            AI Safety Cap: ${result.budgetStatus.estimatedCostUsd.toFixed(4)} / $
            {result.budgetStatus.dailyLimitUsd.toFixed(2)} daily
          </span>
        )}
      </div>

      <div className="mt-3.5">
        <label htmlFor="plain-english-input" className="sr-only">
          Describe your AI workload in plain English
        </label>
        <textarea
          ref={textareaRef}
          id="plain-english-input"
          rows={3}
          maxLength={2500}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (error) {
              setError(null);
            }
          }}
          placeholder='Example: "Customer support chatbot on GPT-4.1 with 10,000 chats/mo, 1,500 input tokens, 500 output tokens, 40% repeated system instructions, and 30% batchable (can wait 24h)."'
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8]/70 dark:focus:border-blue-500 dark:focus:bg-[#0F172A]"
        />

        <div className="mt-2.5 flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">Examples:</span>
            {EXAMPLE_PROMPTS.map((example, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setDescription(example.text);
                  setError(null);
                }}
                className="min-h-[32px] rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] transition hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#1E40AF] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#CBD5E1] dark:hover:border-blue-700 dark:hover:bg-[#1E3A8A]/40 dark:hover:text-blue-200"
              >
                {example.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs font-medium text-[#64748B] tabular-nums dark:text-[#94A3B8]">
              {description.length.toLocaleString('en-US')} / 2,500
            </span>
            <button
              type="button"
              onClick={handleExtract}
              disabled={loading}
              className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Extracting...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                  Extract Workloads
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-[#0F172A] dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-[#F8FAFC]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706] dark:text-amber-400" aria-hidden="true" />
          <div>
            <p className="font-semibold">AI extraction unavailable — manual entry works normally</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">{error}</p>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-4 rounded-xl border border-blue-200 bg-[#EFF6FF]/60 p-4 dark:border-blue-800/60 dark:bg-[#1E3A8A]/20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-emerald-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Extracted {result.workloads.length} workload{result.workloads.length === 1 ? '' : 's'} — confirm to apply
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleApply('replace')}
                className="inline-flex min-h-[36px] items-center rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
              >
                {existingWorkloadCount > 0 ? 'Replace Workload List' : 'Load Into Builder'}
              </button>
              {existingWorkloadCount > 0 && (
                <button
                  type="button"
                  onClick={() => handleApply('append')}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50 dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
                >
                  Append ({existingWorkloadCount})
                </button>
              )}
            </div>
          </div>

          {result.clarificationNeeded.length > 0 && (
            <div className="mt-3 rounded-lg border border-amber-200 bg-white p-3 text-xs text-[#0F172A] dark:border-amber-800/60 dark:bg-[#111827] dark:text-[#F8FAFC]">
              <p className="flex items-center gap-1.5 font-semibold text-[#D97706] dark:text-amber-300">
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                Action needed:
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[#64748B] dark:text-[#94A3B8]">
                {result.clarificationNeeded.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {result.workloads.map((draft) => (
              <div
                key={draft.id}
                className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs dark:border-[#1E293B] dark:bg-[#111827]"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{draft.label}</p>
                  {draft.isUnknownModel ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-xs font-semibold text-[#DC2626] dark:bg-rose-950/60 dark:text-rose-400">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      Select Model
                    </span>
                  ) : draft.isAiEstimated ? (
                    <span className="shrink-0 rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300">
                      Has Inferred Fields
                    </span>
                  ) : (
                    <span className="shrink-0 rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-400">
                      Explicit Match
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[#64748B] tabular-nums dark:text-[#94A3B8]">
                  {draft.provider} ·{' '}
                  {draft.modelId ? (
                    <code className="font-mono text-[#0F172A] dark:text-[#F8FAFC]">{draft.modelId}</code>
                  ) : (
                    <span className="font-semibold text-[#DC2626] dark:text-rose-400">
                      Unmatched ({draft.requestedModelName || 'unknown'})
                    </span>
                  )}{' '}
                  · {draft.requestsPerMonth.toLocaleString('en-US')} req/mo · {draft.avgInputTokens}/
                  {draft.avgOutputTokens} tok · Prefix {draft.repeatedPrefixShare}% · Batch{' '}
                  {draft.batchableShare}%
                </p>
                {draft.explicitFields && draft.explicitFields.length > 0 && (
                  <p className="mt-1 text-xs text-[#16A34A] dark:text-emerald-400">
                    Explicit: {draft.explicitFields.join(', ')}
                  </p>
                )}
                {draft.estimatedFields && draft.estimatedFields.length > 0 && (
                  <p className="mt-0.5 text-xs text-[#D97706] dark:text-amber-300">
                    Inferred (editable): {draft.estimatedFields.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
