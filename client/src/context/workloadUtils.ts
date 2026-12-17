import { createContext } from 'react';
import type { OptimizationAnalysisResult, WorkloadLineInput } from '../types/optimizer';

export const WORKLOAD_STORAGE_KEYS = {
  workloads: 'tokenpilot.workloads.v2',
  preferSameProvider: 'tokenpilot.preferSameProvider.v1',
  enableModelDowngrade: 'tokenpilot.enableModelDowngrade.v1',
  enableSmartRouting: 'tokenpilot.enableSmartRouting.v1',
  enableCommittedCapacity: 'tokenpilot.enableCommittedCapacity.v1',
  lastAnalysis: 'tokenpilot.lastAnalysis.v2',
  lastPublicId: 'tokenpilot.lastPublicId.v1',
} as const;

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

export interface WorkloadStoreValue {
  workloads: WorkloadLineInput[];
  setWorkloads: React.Dispatch<React.SetStateAction<WorkloadLineInput[]>>;
  preferSameProvider: boolean;
  setPreferSameProvider: (val: boolean) => void;
  enableModelDowngrade: boolean;
  setEnableModelDowngrade: (val: boolean) => void;
  enableSmartRouting: boolean;
  setEnableSmartRouting: (val: boolean) => void;
  enableCommittedCapacity: boolean;
  setEnableCommittedCapacity: (val: boolean) => void;
  lastAnalysis: OptimizationAnalysisResult | null;
  setLastAnalysis: React.Dispatch<React.SetStateAction<OptimizationAnalysisResult | null>>;
  lastPublicId: string | null;
  setLastPublicId: React.Dispatch<React.SetStateAction<string | null>>;
  addWorkload: (line?: WorkloadLineInput) => void;
  replaceWorkloads: (lines: WorkloadLineInput[]) => void;
  appendWorkloads: (lines: WorkloadLineInput[]) => void;
  updateWorkload: (id: string, patch: Partial<WorkloadLineInput>) => void;
  duplicateWorkload: (id: string) => void;
  removeWorkload: (id: string) => void;
  clearWorkloads: () => void;
  loadSampleWorkloads: () => void;
}

export const WorkloadContext = createContext<WorkloadStoreValue | null>(null);

export function readJsonStorage<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
  storage?: Pick<Storage, 'getItem'>,
): T {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    const raw = store?.getItem(key);
    if (!raw) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function isValidWorkloadArray(value: unknown): value is WorkloadLineInput[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as WorkloadLineInput).id === 'string' &&
        typeof (item as WorkloadLineInput).requestsPerMonth === 'number',
    )
  );
}

export function isBooleanValue(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

export function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

export function isValidAnalysisOrNull(
  value: unknown,
): value is OptimizationAnalysisResult | null {
  if (value === null) {
    return true;
  }
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as OptimizationAnalysisResult).workloads) &&
    typeof (value as OptimizationAnalysisResult).totals === 'object' &&
    (value as OptimizationAnalysisResult).totals !== null
  );
}

export function applyWorkloadPatch(
  workloads: WorkloadLineInput[],
  id: string,
  patch: Partial<WorkloadLineInput>,
): WorkloadLineInput[] {
  return workloads.map((item) => (item.id === id ? { ...item, ...patch } : item));
}
