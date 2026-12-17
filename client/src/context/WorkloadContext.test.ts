import { describe, expect, it } from 'vitest';
import {
  applyWorkloadPatch,
  createBlankWorkload,
  isValidAnalysisOrNull,
  isValidWorkloadArray,
  readJsonStorage,
} from './workloadUtils';

describe('Workload store shared state helpers', () => {
  it('updates manual avgInputTokens, avgOutputTokens, and requestsPerMonth without corrupting values', () => {
    const initial = [
      {
        ...createBlankWorkload(1),
        id: 'wl-transcript',
        label: 'Call Transcript Summarization',
        provider: 'OpenAI' as const,
        modelId: 'gpt-5.4',
        requestsPerMonth: 8500,
        avgInputTokens: 4000,
        avgOutputTokens: 400,
      },
    ];

    const updatedIn = applyWorkloadPatch(initial, 'wl-transcript', { avgInputTokens: 6500 });
    const updatedOut = applyWorkloadPatch(updatedIn, 'wl-transcript', { avgOutputTokens: 900 });

    expect(updatedOut[0]?.requestsPerMonth).toBe(8500);
    expect(updatedOut[0]?.avgInputTokens).toBe(6500);
    expect(updatedOut[0]?.avgOutputTokens).toBe(900);
  });

  it('safely ignores corrupted or non-array localStorage values instead of crashing UI .length checks', () => {
    const objectInsteadOfArray = { getItem: () => JSON.stringify({ broken: true }) };
    const invalidJson = { getItem: () => '{bad json' };
    const brokenAnalysis = { getItem: () => JSON.stringify({ totalMonthlyCost: 10 }) };

    const validAnalysis = {
      getItem: () => JSON.stringify({ workloads: [], totals: { monthlySavings: 0 } }),
    };

    expect(readJsonStorage('k', [], isValidWorkloadArray, objectInsteadOfArray)).toEqual([]);
    expect(readJsonStorage('k', [], isValidWorkloadArray, invalidJson)).toEqual([]);
    expect(readJsonStorage('k', null, isValidAnalysisOrNull, brokenAnalysis)).toBeNull();
    expect(readJsonStorage('k', null, isValidAnalysisOrNull, validAnalysis)).toEqual({
      workloads: [],
      totals: { monthlySavings: 0 },
    });
  });
});
