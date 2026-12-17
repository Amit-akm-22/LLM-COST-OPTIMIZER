import { useContext } from 'react';
import {
  createBlankWorkload,
  SAMPLE_WORKLOAD_PRESET,
  WorkloadContext,
  type WorkloadStoreValue,
} from '../context/workloadUtils';

export { createBlankWorkload, SAMPLE_WORKLOAD_PRESET };

export function useWorkloadStore(): WorkloadStoreValue {
  const ctx = useContext(WorkloadContext);
  if (!ctx) {
    throw new Error('useWorkloadStore must be used inside WorkloadProvider');
  }
  return ctx;
}
