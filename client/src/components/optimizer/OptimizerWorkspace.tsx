import { ArrowRight, Calculator, Layers, Plus, RotateCcw, Sparkles, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkloadStore } from '../../hooks/useWorkloadStore';
import {
  analyzeWorkloadsApi,
  extractApiError,
  fetchHealthApi,
  fetchModelsApi,
} from '../../services/api';
import type {
  CatalogueMetadata,
  ModelCatalogueItem,
  OptimizationAnalysisResult,
  ParsedWorkloadDraft,
} from '../../types/optimizer';
import { workloadLineClientSchema } from '../../utils/formatters';
import { ErrorState } from '../common/ErrorState';
import { PlainEnglishIntake } from '../intake/PlainEnglishIntake';
import { WorkloadLineCard } from '../intake/WorkloadLineCard';

export function OptimizerWorkspace({
  intakeRef,
  navigateOnCalculate = true,
  onCalculatedInline,
  onMetaLoaded,
}: {
  intakeRef?: React.RefObject<HTMLTextAreaElement>;
  navigateOnCalculate?: boolean;
  onCalculatedInline?: (analysis: OptimizationAnalysisResult) => void;
  onMetaLoaded?: (meta: CatalogueMetadata) => void;
}) {
  const navigate = useNavigate();
  const {
    workloads,
    preferSameProvider,
    setPreferSameProvider,
    enableModelDowngrade,
    setEnableModelDowngrade,
    enableSmartRouting,
    setEnableSmartRouting,
    enableCommittedCapacity,
    setEnableCommittedCapacity,
    setLastAnalysis,
    setLastPublicId,
    addWorkload,
    replaceWorkloads,
    appendWorkloads,
    updateWorkload,
    duplicateWorkload,
    removeWorkload,
    clearWorkloads,
    loadSampleWorkloads,
  } = useWorkloadStore();

  const [models, setModels] = useState<ModelCatalogueItem[]>([]);
  const [loadingModels, setLoadingModels] = useState(true);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [hasPendingDrafts, setHasPendingDrafts] = useState(false);

  async function loadCatalogue() {
    setLoadingModels(true);
    setModelsError(null);
    try {
      const [modelsData] = await Promise.all([fetchModelsApi(), fetchHealthApi()]);
      setModels(Array.isArray(modelsData?.models) ? modelsData.models : []);
      if (modelsData?.meta) {
        onMetaLoaded?.(modelsData.meta);
      }
    } catch (err) {
      setModels([]);
      setModelsError(extractApiError(err).message);
    } finally {
      setLoadingModels(false);
    }
  }

  useEffect(() => {
    void loadCatalogue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function normalizeDrafts(drafts: ParsedWorkloadDraft[]) {
    return drafts.map((d) => ({
      id: d.id,
      label: d.label,
      provider: d.provider,
      modelId: d.modelId,
      requestedModelName: d.requestedModelName,
      requestsPerMonth: d.requestsPerMonth,
      avgInputTokens: d.avgInputTokens,
      avgOutputTokens: d.avgOutputTokens,
      taskType: d.taskType,
      qualityRequirement: d.qualityRequirement,
      repeatedPrefixShare: d.repeatedPrefixShare,
      batchableShare: d.batchableShare,
      deepseekTrafficProfile: d.deepseekTrafficProfile ?? 'off_peak',
      isAiEstimated: d.isAiEstimated,
      estimatedFields: d.estimatedFields,
    }));
  }

  function handleReplaceWithAiDrafts(drafts: ParsedWorkloadDraft[]) {
    replaceWorkloads(normalizeDrafts(drafts));
    setCalcError(null);
  }

  function handleAppendAiDrafts(drafts: ParsedWorkloadDraft[]) {
    appendWorkloads(normalizeDrafts(drafts));
    setCalcError(null);
  }

  async function handleCalculate() {
    if (hasPendingDrafts) {
      setCalcError(
        'You have extracted AI workloads waiting above. Click "Replace Workload List" or "Load Into Builder" first.',
      );
      return;
    }

    if (workloads.length === 0) {
      setCalcError('Please add at least one workload line before calculating.');
      return;
    }

    for (let i = 0; i < workloads.length; i += 1) {
      const item = workloads[i];
      if (!item?.modelId) {
        setCalcError(
          `Workload #${i + 1} (${item?.label || 'Untitled'}): Requested model "${
            item?.requestedModelName || 'unknown'
          }" is not in our verified catalogue. Please select a verified model before calculating.`,
        );
        return;
      }

      const check = workloadLineClientSchema.safeParse(item);
      if (!check.success) {
        const firstIssue = check.error.issues[0];
        setCalcError(
          `Workload #${i + 1} (${item?.label || 'Untitled'}): ${firstIssue?.message ?? 'Invalid input'}`,
        );
        return;
      }
    }

    setCalculating(true);
    setCalcError(null);
    try {
      const analysis = await analyzeWorkloadsApi({
        workloads,
        preferSameProvider,
        enableModelDowngrade,
        enableSmartRouting,
        enableCommittedCapacity,
      });
      setLastAnalysis(analysis);
      setLastPublicId(null);
      if (navigateOnCalculate) {
        navigate('/results');
      } else {
        onCalculatedInline?.(analysis);
      }
    } catch (err) {
      setCalcError(extractApiError(err).message);
    } finally {
      setCalculating(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Step 1: Compact AI Intake */}
      <PlainEnglishIntake
        existingWorkloadCount={workloads.length}
        onReplaceWithDrafts={handleReplaceWithAiDrafts}
        onAppendDrafts={handleAppendAiDrafts}
        onPendingChange={setHasPendingDrafts}
        textareaRef={intakeRef}
      />

      {/* Step 2: Workload Line Builder */}
      <section aria-labelledby="manual-builder-heading" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1E40AF] dark:bg-[#1E3A8A]/45 dark:text-blue-200">
              Step 2 · Configuration &amp; Scenarios
            </span>
            <h2 id="manual-builder-heading" className="mt-1.5 text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] sm:text-xl">
              Workload Configuration ({workloads.length})
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] sm:text-sm">
              Verify or adjust requests/mo, token sizes, caching prefix %, and batchable % below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadSampleWorkloads}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50 dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
              Load Example
            </button>
            {workloads.length > 0 && (
              <button
                type="button"
                onClick={clearWorkloads}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748B] transition hover:bg-slate-50 hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#111827] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={() => addWorkload()}
              disabled={loadingModels || models.length === 0}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 dark:border dark:border-[#334155] dark:bg-[#1E293B] dark:hover:bg-[#334155]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Workload
            </button>
          </div>
        </div>

        {modelsError && (
          <ErrorState
            title="Could not load verified model catalogue"
            message={modelsError}
            onRetry={() => void loadCatalogue()}
          />
        )}

        {loadingModels ? (
          <div className="h-48 animate-pulse rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#111827]" />
        ) : workloads.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-white p-8 text-center dark:border-[#334155] dark:bg-[#111827]">
            <Layers className="mx-auto h-9 w-9 text-[#64748B] dark:text-[#94A3B8]" aria-hidden="true" />
            <h3 className="mt-2.5 text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              No workload lines configured yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#64748B] dark:text-[#94A3B8]">
              Use the plain-English AI intake above, add a workload manually, or load an example
              multi-provider stack.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => addWorkload()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1E40AF]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Workload
              </button>
              <button
                type="button"
                onClick={loadSampleWorkloads}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
              >
                Load Example
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {workloads.map((wl, idx) => (
              <WorkloadLineCard
                key={wl.id}
                index={idx}
                workload={wl}
                models={models}
                onChange={(id, patch) => {
                  updateWorkload(id, patch);
                  setCalcError(null);
                }}
                onDuplicate={duplicateWorkload}
                onRemove={removeWorkload}
                canRemove={workloads.length > 1}
              />
            ))}
          </div>
        )}

        {/* Lever Controls & Primary Calculate CTA */}
        {workloads.length > 0 && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827] sm:p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="grid gap-2.5 text-xs sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={preferSameProvider}
                    onChange={(e) => setPreferSameProvider(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E2E8F0] text-[#2563EB] accent-[#2563EB] dark:border-[#334155] dark:bg-[#0B1220]"
                  />
                  <span className="font-medium">Keep same provider</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={enableModelDowngrade}
                    onChange={(e) => setEnableModelDowngrade(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E2E8F0] text-[#2563EB] accent-[#2563EB] dark:border-[#334155] dark:bg-[#0B1220]"
                  />
                  <span className="font-medium">Model downgrades</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={enableSmartRouting}
                    onChange={(e) => setEnableSmartRouting(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E2E8F0] text-[#2563EB] accent-[#2563EB] dark:border-[#334155] dark:bg-[#0B1220]"
                  />
                  <span className="font-medium">Smart routing</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={enableCommittedCapacity}
                    onChange={(e) => setEnableCommittedCapacity(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E2E8F0] text-[#2563EB] accent-[#2563EB] dark:border-[#334155] dark:bg-[#0B1220]"
                  />
                  <span className="font-medium">Assumed 20% committed capacity</span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleCalculate}
                disabled={calculating || loadingModels}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E40AF] disabled:opacity-60"
              >
                {calculating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Calculating Report...
                  </>
                ) : (
                  <>
                    <Calculator className="h-4 w-4" aria-hidden="true" />
                    Calculate Cost Optimization
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>

            {calcError && (
              <div role="alert" className="mt-4">
                <ErrorState title="Could not run optimization" message={calcError} />
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
