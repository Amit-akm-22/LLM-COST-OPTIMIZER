import { AlertTriangle, Copy, HelpCircle, Sparkles, Trash2 } from 'lucide-react';
import type {
  DeepSeekTrafficProfile,
  ModelCatalogueItem,
  ProviderName,
  QualityRequirement,
  TaskType,
  WorkloadLineInput,
} from '../../types/optimizer';
import { formatTokenRateUsd, QUALITY_OPTIONS, TASK_TYPE_OPTIONS } from '../../utils/formatters';

const PROVIDERS: ProviderName[] = ['OpenAI', 'Anthropic', 'Google', 'Mistral', 'DeepSeek', 'Groq'];

function InferredBadge() {
  return (
    <span className="ml-1 inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300">
      Inferred
    </span>
  );
}

export function WorkloadLineCard({
  index,
  workload,
  models,
  onChange,
  onDuplicate,
  onRemove,
  canRemove,
}: {
  index: number;
  workload: WorkloadLineInput;
  models: ModelCatalogueItem[];
  onChange: (id: string, patch: Partial<WorkloadLineInput>) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}) {
  const providerModels = models.filter((m) => m.provider === workload.provider);
  const selectedModel = models.find((m) => m.modelId === workload.modelId);
  const isUnknownModel = !workload.modelId || !selectedModel;

  function clearInferredField(field: string) {
    if (!workload.estimatedFields?.includes(field)) {
      return undefined;
    }
    return workload.estimatedFields.filter((f) => f !== field);
  }

  function handleProviderChange(nextProvider: ProviderName) {
    const firstModel = models.find((m) => m.provider === nextProvider);
    const cleaned = workload.estimatedFields?.filter(
      (f) => f !== 'provider' && f !== 'modelId',
    );
    onChange(workload.id, {
      provider: nextProvider,
      modelId: firstModel?.modelId ?? '',
      requestedModelName: undefined,
      ...(cleaned ? { estimatedFields: cleaned } : {}),
    });
  }

  const labelId = `wl-label-${workload.id}`;
  const providerId = `wl-provider-${workload.id}`;
  const modelSelectId = `wl-model-${workload.id}`;
  const reqId = `wl-req-${workload.id}`;
  const inId = `wl-in-${workload.id}`;
  const outId = `wl-out-${workload.id}`;
  const taskId = `wl-task-${workload.id}`;
  const qualityId = `wl-quality-${workload.id}`;
  const prefixId = `wl-prefix-${workload.id}`;
  const batchId = `wl-batch-${workload.id}`;
  const deepseekProfileId = `wl-deepseek-${workload.id}`;

  const isEstimated = (field: string) => workload.estimatedFields?.includes(field);
  const totalMonthlyInput = workload.requestsPerMonth * workload.avgInputTokens;
  const totalMonthlyOutput = workload.requestsPerMonth * workload.avgOutputTokens;

  return (
    <article className="rounded-xl border border-[#E2E8F0] bg-white p-4 transition hover:border-slate-300 dark:border-[#1E293B] dark:bg-[#111827] dark:hover:border-[#334155] sm:p-5">
      {/* Compact Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3 dark:border-[#1E293B]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#2563EB] text-xs font-semibold text-white">
            {index + 1}
          </span>
          <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] sm:text-base">
            {workload.label || `Workload #${index + 1}`}
          </h3>
          {selectedModel && (
            <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-xs font-medium text-[#64748B] tabular-nums dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#94A3B8]">
              {selectedModel.inputPricePerMillion !== null
                ? `${formatTokenRateUsd(selectedModel.inputPricePerMillion)} in / ${formatTokenRateUsd(selectedModel.outputPricePerMillion)} out per 1M`
                : 'Enterprise pricing unavailable'}
            </span>
          )}
          {workload.isAiEstimated && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Review inferred
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDuplicate(workload.id)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
          >
            <Copy className="h-3.5 w-3.5 text-[#64748B] dark:text-[#94A3B8]" aria-hidden="true" />
            Duplicate
          </button>
          <button
            type="button"
            onClick={() => onRemove(workload.id)}
            disabled={!canRemove}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#DC2626] transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#334155] dark:bg-[#0B1220] dark:text-rose-400 dark:hover:bg-rose-950/40"
            title={canRemove ? 'Remove workload line' : 'At least one workload line is required'}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>

      {/* Group 1 (Fields 1–5): Identity & Task Quality */}
      <div className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor={labelId} className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              1. Workload name
            </label>
            <input
              id={labelId}
              type="text"
              value={workload.label}
              maxLength={120}
              onChange={(e) => onChange(workload.id, { label: e.target.value })}
              placeholder="e.g., Support Chatbot"
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8]/70 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor={providerId} className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              2. Provider {isEstimated('provider') && <InferredBadge />}
            </label>
            <select
              id={providerId}
              value={workload.provider}
              onChange={(e) => handleProviderChange(e.target.value as ProviderName)}
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-blue-500"
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor={modelSelectId} className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              3. Current model {isEstimated('modelId') && <InferredBadge />}
            </label>
            <select
              id={modelSelectId}
              value={workload.modelId}
              onChange={(e) => {
                const cleaned = clearInferredField('modelId');
                onChange(workload.id, {
                  modelId: e.target.value,
                  requestedModelName: undefined,
                  ...(cleaned ? { estimatedFields: cleaned } : {}),
                });
              }}
              className={`mt-1.5 min-h-[40px] w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-blue-500 ${
                isUnknownModel
                  ? 'border-[#DC2626] bg-rose-50/40 dark:border-rose-500 dark:bg-rose-950/30'
                  : 'border-[#E2E8F0] dark:border-[#334155]'
              }`}
            >
              {isUnknownModel && <option value="">-- Select verified model --</option>}
              {providerModels.map((model) => (
                <option key={model.modelId} value={model.modelId}>
                  {model.displayName}
                  {model.pricingStatus === 'preview' ? ' [Preview]' : ''}
                  {model.pricingStatus === 'enterprise_contact_sales' ? ' [Enterprise]' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={taskId} className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              4. Task type {isEstimated('taskType') && <InferredBadge />}
            </label>
            <select
              id={taskId}
              value={workload.taskType}
              onChange={(e) => {
                const cleaned = clearInferredField('taskType');
                onChange(workload.id, {
                  taskType: e.target.value as TaskType,
                  ...(cleaned ? { estimatedFields: cleaned } : {}),
                });
              }}
              title={TASK_TYPE_OPTIONS.find((t) => t.value === workload.taskType)?.hint}
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-blue-500"
            >
              {TASK_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={qualityId} className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              5. Quality requirement {isEstimated('qualityRequirement') && <InferredBadge />}
            </label>
            <select
              id={qualityId}
              value={workload.qualityRequirement}
              onChange={(e) => {
                const cleaned = clearInferredField('qualityRequirement');
                onChange(workload.id, {
                  qualityRequirement: e.target.value as QualityRequirement,
                  ...(cleaned ? { estimatedFields: cleaned } : {}),
                });
              }}
              title={QUALITY_OPTIONS.find((q) => q.value === workload.qualityRequirement)?.description}
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-blue-500"
            >
              {QUALITY_OPTIONS.map((q) => (
                <option key={q.value} value={q.value}>
                  {q.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Conditional Status Alerts */}
      {(isUnknownModel ||
        selectedModel?.pricingStatus === 'deprecated' ||
        selectedModel?.pricingStatus === 'enterprise_contact_sales' ||
        selectedModel?.pricingStatus === 'preview') && (
        <div className="mt-3 space-y-2">
          {isUnknownModel && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-[#0F172A] dark:border-rose-800/60 dark:bg-rose-950/35 dark:text-[#F8FAFC]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626] dark:text-rose-400" aria-hidden="true" />
              <span>
                <strong>Unlisted model preserved:</strong> &ldquo;
                {workload.requestedModelName || 'Unspecified'}&rdquo; requires choosing a verified
                model above.
              </span>
            </div>
          )}
          {selectedModel?.pricingStatus === 'deprecated' && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-[#0F172A] dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-[#F8FAFC]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706] dark:text-amber-400" aria-hidden="true" />
              <span>
                <strong>Deprecated baseline:</strong> {selectedModel.pricingNotes}
              </span>
            </div>
          )}
          {selectedModel?.pricingStatus === 'enterprise_contact_sales' && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-[#0F172A] dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-[#F8FAFC]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706] dark:text-amber-400" aria-hidden="true" />
              <span>
                <strong>Enterprise pricing unavailable:</strong> Public rates are unpublished (never
                assumed $0).
              </span>
            </div>
          )}
          {selectedModel?.pricingStatus === 'preview' && (
            <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-[#EFF6FF] px-3 py-2 text-xs text-[#0F172A] dark:border-blue-800/70 dark:bg-[#1E3A8A]/35 dark:text-[#F8FAFC]">
              <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
              <span>
                <strong>Preview status:</strong> Evaluation model; recommendations prioritize GA
                production alternatives.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Group 2 (Fields 6–8 + Monthly Token Totals Strip) */}
      <div className="mt-4 space-y-3">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor={reqId} className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              6. Requests per month {isEstimated('requestsPerMonth') && <InferredBadge />}
            </label>
            <input
              id={reqId}
              type="number"
              min={0}
              step={100}
              value={workload.requestsPerMonth}
              onChange={(e) => {
                const cleaned = clearInferredField('requestsPerMonth');
                onChange(workload.id, {
                  requestsPerMonth: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  ...(cleaned ? { estimatedFields: cleaned } : {}),
                });
              }}
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor={inId} className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              7. Avg input tokens / req {isEstimated('avgInputTokens') && <InferredBadge />}
            </label>
            <input
              id={inId}
              type="number"
              min={0}
              step={50}
              value={workload.avgInputTokens}
              onChange={(e) => {
                const cleaned = clearInferredField('avgInputTokens');
                onChange(workload.id, {
                  avgInputTokens: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  ...(cleaned ? { estimatedFields: cleaned } : {}),
                });
              }}
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor={outId} className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              8. Avg output tokens / req {isEstimated('avgOutputTokens') && <InferredBadge />}
            </label>
            <input
              id={outId}
              type="number"
              min={0}
              step={50}
              value={workload.avgOutputTokens}
              onChange={(e) => {
                const cleaned = clearInferredField('avgOutputTokens');
                onChange(workload.id, {
                  avgOutputTokens: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  ...(cleaned ? { estimatedFields: cleaned } : {}),
                });
              }}
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-[#EFF6FF] px-4 py-2.5 text-xs tabular-nums dark:border-blue-800/70 dark:bg-[#1E3A8A]/35">
          <span className="font-semibold text-[#1E40AF] dark:text-blue-200">
            Calculated Monthly Volume
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[#0F172A] dark:text-[#F8FAFC]">
            <span>
              Monthly Input:{' '}
              <strong className="font-semibold text-[#1E40AF] dark:text-blue-300">
                {totalMonthlyInput.toLocaleString('en-US')}
              </strong>
            </span>
            <span>
              Monthly Output:{' '}
              <strong className="font-semibold text-[#1E40AF] dark:text-blue-300">
                {totalMonthlyOutput.toLocaleString('en-US')}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Row 3 (Fields 9–10): Aligned Compact Percentage Sliders */}
      <div className="mt-3.5 grid gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 dark:border-[#1E293B] dark:bg-[#0B1220] sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={prefixId} className="text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              9. Repeated-prefix share {isEstimated('repeatedPrefixShare') && <InferredBadge />}
            </label>
            <span className="rounded bg-[#EFF6FF] px-2 py-0.5 font-mono text-xs font-semibold text-[#1E40AF] tabular-nums dark:bg-[#1E3A8A]/50 dark:text-blue-300">
              {workload.repeatedPrefixShare}%
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <input
              id={prefixId}
              type="range"
              min={0}
              max={100}
              step={1}
              value={workload.repeatedPrefixShare}
              onChange={(e) => {
                const cleaned = clearInferredField('repeatedPrefixShare');
                onChange(workload.id, {
                  repeatedPrefixShare: Number(e.target.value),
                  ...(cleaned ? { estimatedFields: cleaned } : {}),
                });
              }}
              className="tp-slider w-full"
            />
          </div>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            System instructions or static prefix reused across requests.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={batchId} className="text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              10. Batchable request share {isEstimated('batchableShare') && <InferredBadge />}
            </label>
            <span className="rounded bg-[#EFF6FF] px-2 py-0.5 font-mono text-xs font-semibold text-[#1E40AF] tabular-nums dark:bg-[#1E3A8A]/50 dark:text-blue-300">
              {workload.batchableShare}%
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <input
              id={batchId}
              type="range"
              min={0}
              max={100}
              step={1}
              value={workload.batchableShare}
              onChange={(e) => {
                const cleaned = clearInferredField('batchableShare');
                onChange(workload.id, {
                  batchableShare: Number(e.target.value),
                  ...(cleaned ? { estimatedFields: cleaned } : {}),
                });
              }}
              className="tp-slider w-full"
            />
          </div>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Requests that can wait up to 24h for async Batch APIs.
          </p>
        </div>

        {workload.provider === 'DeepSeek' && (
          <div className="border-t border-[#E2E8F0] pt-3 dark:border-[#1E293B] sm:col-span-2">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor={deepseekProfileId} className="text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
                DeepSeek traffic time window:
              </label>
              <select
                id={deepseekProfileId}
                value={workload.deepseekTrafficProfile ?? 'off_peak'}
                onChange={(e) =>
                  onChange(workload.id, {
                    deepseekTrafficProfile: e.target.value as DeepSeekTrafficProfile,
                  })
                }
                className="min-h-[36px] rounded-lg border border-[#E2E8F0] bg-white px-3 py-1 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:focus:border-blue-500"
              >
                <option value="off_peak">Off-Peak ($0.66/$1.98 Pro · $0.15/$0.60 Flash)</option>
                <option value="peak">Peak UTC only (2× rates)</option>
                <option value="blended">24/7 Blended (79.2% Off-Peak, 20.8% Peak)</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
