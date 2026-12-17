import { useCallback, useEffect, useState } from 'react';
import type { OptimizationAnalysisResult, WorkloadLineInput } from '../types/optimizer';

const STORAGE_KEYS = {
  workloads: 'tokenpilot.workloads.v2',
  preferSameProvider: 'tokenpilot.preferSameProvider.v1',
  enableModelDowngrade: 'tokenpilot.enableModelDowngrade.v1',
  enableSmartRouting: 'tokenpilot.enableSmartRouting.v1',
  enableCommittedCapacity: 'tokenpilot.enableCommittedCapacity.v1',
  lastAnalysis: 'tokenpilot.lastAnalysis.v2',
  lastPublicId: 'tokenpilot.lastPublicId.v1',
} as const;

/**
 * Blank workloads intentionally start at 0 rather than pre-filling fake
 * volumes like 40,000 req x 2,500 tokens so stale defaults never distort user totals.
 */
export function createBlankWorkload(index = 1): WorkloadLineInput {
  return {
    id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: `Workload #${index}`,
    provider: 'OpenAI',
    modelId: 'gpt-5.4',
    requestsPerMonth: 0,
    avgInputTokens: 0,
    avgOutputTokens: 0,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 0,
    batchableShare: 0,
    deepseekTrafficProfile: 'off_peak',
    isAiEstimated: false,
    estimatedFields: [],
  };
}

export const SAMPLE_WORKLOAD_PRESET: WorkloadLineInput[] = [
  {
    id: 'preset-support-chat',
    label: 'Example: Customer Support Chatbot',
    provider: 'OpenAI',
    modelId: 'gpt-5.4',
    requestsPerMonth: 40_000,
    avgInputTokens: 2_500,
    avgOutputTokens: 500,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 50,
    batchableShare: 0,
    isAiEstimated: false,
  },
  {
    id: 'preset-ticket-triage',
    label: 'Example: Nightly Ticket Classification',
    provider: 'Anthropic',
    modelId: 'claude-sonnet-5-5',
    requestsPerMonth: 200_000,
    avgInputTokens: 900,
    avgOutputTokens: 120,
    taskType: 'classification_extraction',
    qualityRequirement: 'cheapest_that_works',
    repeatedPrefixShare: 60,
    batchableShare: 100,
    isAiEstimated: false,
  },
  {
    id: 'preset-rag-qa',
    label: 'Example: Internal Docs RAG Q&A',
    provider: 'Google',
    modelId: 'gemini-3.5-flash',
    requestsPerMonth: 75_000,
    avgInputTokens: 5_000,
    avgOutputTokens: 450,
    taskType: 'rag_qa',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 45,
    batchableShare: 10,
    isAiEstimated: false,
  },
];

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useWorkloadStore() {
  const [workloads, setWorkloads] = useState<WorkloadLineInput[]>(() =>
    readJsonStorage<WorkloadLineInput[]>(STORAGE_KEYS.workloads, []),
  );
  const [preferSameProvider, setPreferSameProvider] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.preferSameProvider, false),
  );
  const [enableModelDowngrade, setEnableModelDowngrade] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.enableModelDowngrade, true),
  );
  const [enableSmartRouting, setEnableSmartRouting] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.enableSmartRouting, true),
  );
  const [enableCommittedCapacity, setEnableCommittedCapacity] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.enableCommittedCapacity, true),
  );
  const [lastAnalysis, setLastAnalysis] = useState<OptimizationAnalysisResult | null>(() =>
    readJsonStorage<OptimizationAnalysisResult | null>(STORAGE_KEYS.lastAnalysis, null),
  );
  const [lastPublicId, setLastPublicId] = useState<string | null>(() =>
    readJsonStorage<string | null>(STORAGE_KEYS.lastPublicId, null),
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.workloads, JSON.stringify(workloads));
    } catch {
      // Ignore storage quota errors
    }
  }, [workloads]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.preferSameProvider,
        JSON.stringify(preferSameProvider),
      );
      localStorage.setItem(
        STORAGE_KEYS.enableModelDowngrade,
        JSON.stringify(enableModelDowngrade),
      );
      localStorage.setItem(
        STORAGE_KEYS.enableSmartRouting,
        JSON.stringify(enableSmartRouting),
      );
      localStorage.setItem(
        STORAGE_KEYS.enableCommittedCapacity,
        JSON.stringify(enableCommittedCapacity),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [preferSameProvider, enableModelDowngrade, enableSmartRouting, enableCommittedCapacity]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lastAnalysis, JSON.stringify(lastAnalysis));
    } catch {
      // Ignore storage quota errors
    }
  }, [lastAnalysis]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lastPublicId, JSON.stringify(lastPublicId));
    } catch {
      // Ignore storage quota errors
    }
  }, [lastPublicId]);

  const addWorkload = useCallback((line?: WorkloadLineInput) => {
    setWorkloads((prev) => [...prev, line ?? createBlankWorkload(prev.length + 1)]);
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const replaceWorkloads = useCallback((lines: WorkloadLineInput[]) => {
    setWorkloads(lines);
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const appendWorkloads = useCallback((lines: WorkloadLineInput[]) => {
    setWorkloads((prev) => [...prev, ...lines]);
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const updateWorkload = useCallback((id: string, patch: Partial<WorkloadLineInput>) => {
    setWorkloads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const duplicateWorkload = useCallback((id: string) => {
    setWorkloads((prev) => {
      const target = prev.find((item) => item.id === id);
      if (!target) {
        return prev;
      }
      const copy: WorkloadLineInput = {
        ...target,
        id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label: `${target.label} (Copy)`,
      };
      return [...prev, copy];
    });
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const removeWorkload = useCallback((id: string) => {
    setWorkloads((prev) => prev.filter((item) => item.id !== id));
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const clearWorkloads = useCallback(() => {
    setWorkloads([]);
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const loadSampleWorkloads = useCallback(() => {
    setWorkloads(
      SAMPLE_WORKLOAD_PRESET.map((item, idx) => ({
        ...item,
        id: `preset-${Date.now()}-${idx}`,
      })),
    );
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  return {
    workloads,
    setWorkloads,
    preferSameProvider,
    setPreferSameProvider,
    enableModelDowngrade,
    setEnableModelDowngrade,
    enableSmartRouting,
    setEnableSmartRouting,
    enableCommittedCapacity,
    setEnableCommittedCapacity,
    lastAnalysis,
    setLastAnalysis,
    lastPublicId,
    setLastPublicId,
    addWorkload,
    replaceWorkloads,
    appendWorkloads,
    updateWorkload,
    duplicateWorkload,
    removeWorkload,
    clearWorkloads,
    loadSampleWorkloads,
  };
}
