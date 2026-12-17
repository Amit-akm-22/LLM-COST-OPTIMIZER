import { type ReactNode, useCallback, useEffect, useState } from 'react';
import type { OptimizationAnalysisResult, WorkloadLineInput } from '../types/optimizer';
import {
  applyWorkloadPatch,
  createBlankWorkload,
  isBooleanValue,
  isNullableString,
  isValidAnalysisOrNull,
  isValidWorkloadArray,
  readJsonStorage,
  SAMPLE_WORKLOAD_PRESET,
  WORKLOAD_STORAGE_KEYS,
  WorkloadContext,
} from './workloadUtils';

export function WorkloadProvider({ children }: { children: ReactNode }) {
  const [workloads, setWorkloads] = useState<WorkloadLineInput[]>(() =>
    readJsonStorage<WorkloadLineInput[]>(
      WORKLOAD_STORAGE_KEYS.workloads,
      [],
      isValidWorkloadArray,
    ),
  );
  const [preferSameProviderState, setPreferSameProviderState] = useState<boolean>(() =>
    readJsonStorage<boolean>(WORKLOAD_STORAGE_KEYS.preferSameProvider, false, isBooleanValue),
  );
  const [enableModelDowngradeState, setEnableModelDowngradeState] = useState<boolean>(() =>
    readJsonStorage<boolean>(WORKLOAD_STORAGE_KEYS.enableModelDowngrade, true, isBooleanValue),
  );
  const [enableSmartRoutingState, setEnableSmartRoutingState] = useState<boolean>(() =>
    readJsonStorage<boolean>(WORKLOAD_STORAGE_KEYS.enableSmartRouting, true, isBooleanValue),
  );
  const [enableCommittedCapacityState, setEnableCommittedCapacityState] = useState<boolean>(() =>
    readJsonStorage<boolean>(
      WORKLOAD_STORAGE_KEYS.enableCommittedCapacity,
      true,
      isBooleanValue,
    ),
  );
  const [lastAnalysis, setLastAnalysis] = useState<OptimizationAnalysisResult | null>(() =>
    readJsonStorage<OptimizationAnalysisResult | null>(
      WORKLOAD_STORAGE_KEYS.lastAnalysis,
      null,
      isValidAnalysisOrNull,
    ),
  );
  const [lastPublicId, setLastPublicId] = useState<string | null>(() =>
    readJsonStorage<string | null>(WORKLOAD_STORAGE_KEYS.lastPublicId, null, isNullableString),
  );

  useEffect(() => {
    try {
      localStorage.setItem(WORKLOAD_STORAGE_KEYS.workloads, JSON.stringify(workloads));
    } catch {
      // Ignore storage quota errors
    }
  }, [workloads]);

  useEffect(() => {
    try {
      localStorage.setItem(
        WORKLOAD_STORAGE_KEYS.preferSameProvider,
        JSON.stringify(preferSameProviderState),
      );
      localStorage.setItem(
        WORKLOAD_STORAGE_KEYS.enableModelDowngrade,
        JSON.stringify(enableModelDowngradeState),
      );
      localStorage.setItem(
        WORKLOAD_STORAGE_KEYS.enableSmartRouting,
        JSON.stringify(enableSmartRoutingState),
      );
      localStorage.setItem(
        WORKLOAD_STORAGE_KEYS.enableCommittedCapacity,
        JSON.stringify(enableCommittedCapacityState),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    preferSameProviderState,
    enableModelDowngradeState,
    enableSmartRoutingState,
    enableCommittedCapacityState,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(WORKLOAD_STORAGE_KEYS.lastAnalysis, JSON.stringify(lastAnalysis));
    } catch {
      // Ignore storage quota errors
    }
  }, [lastAnalysis]);

  useEffect(() => {
    try {
      localStorage.setItem(WORKLOAD_STORAGE_KEYS.lastPublicId, JSON.stringify(lastPublicId));
    } catch {
      // Ignore storage quota errors
    }
  }, [lastPublicId]);

  const setPreferSameProvider = useCallback((val: boolean) => {
    setPreferSameProviderState(val);
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const setEnableModelDowngrade = useCallback((val: boolean) => {
    setEnableModelDowngradeState(val);
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const setEnableSmartRouting = useCallback((val: boolean) => {
    setEnableSmartRoutingState(val);
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

  const setEnableCommittedCapacity = useCallback((val: boolean) => {
    setEnableCommittedCapacityState(val);
    setLastAnalysis(null);
    setLastPublicId(null);
  }, []);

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
    setWorkloads((prev) => applyWorkloadPatch(prev, id, patch));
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

  return (
    <WorkloadContext.Provider
      value={{
        workloads,
        setWorkloads,
        preferSameProvider: preferSameProviderState,
        setPreferSameProvider,
        enableModelDowngrade: enableModelDowngradeState,
        setEnableModelDowngrade,
        enableSmartRouting: enableSmartRoutingState,
        setEnableSmartRouting,
        enableCommittedCapacity: enableCommittedCapacityState,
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
      }}
    >
      {children}
    </WorkloadContext.Provider>
  );
}
