import type { ModelPricingEntry } from '../../types/domain.js';
import type { CachingEvaluation } from './cachingCalculator.js';
import type { ResolvedModelRates } from './pricingResolver.js';

export interface PartitionCostResult {
  totalCost: number;
  batchApplied: boolean;
  batchReason: string;
}

/**
 * Computes exact cost over 4 disjoint input partitions and 2 disjoint output partitions
 * so Prompt Caching and Batch Pricing NEVER double-count overlapping tokens.
 */
export function computeDisjointPartitionCost(params: {
  model: ModelPricingEntry;
  rates: ResolvedModelRates;
  caching: CachingEvaluation;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  batchableSharePercent: number;
  enableBatch: boolean;
}): PartitionCostResult {
  const {
    model,
    rates,
    caching,
    monthlyInputTokens,
    monthlyOutputTokens,
    batchableSharePercent,
    enableBatch,
  } = params;

  if (!rates.isPriced || (monthlyInputTokens <= 0 && monthlyOutputTokens <= 0)) {
    return {
      totalCost: 0,
      batchApplied: false,
      batchReason: 'No priced token traffic to process.',
    };
  }

  const p = caching.eligible ? caching.effectivePrefixShare : 0;
  const cachedRate = caching.eligible ? caching.effectiveCachedInputPerM : rates.inputPerM;

  const rawBatchShare = Math.max(0, Math.min(1, batchableSharePercent / 100));
  const batchSupported =
    enableBatch &&
    rawBatchShare > 0 &&
    model.supportsBatch &&
    rates.batchInputPerM !== null &&
    rates.batchOutputPerM !== null;

  const b = batchSupported ? rawBatchShare : 0;

  // Disjoint traffic fractions (sum of input shares = 1; sum of output shares = 1)
  const realtimeUncachedInTokens = monthlyInputTokens * (1 - b) * (1 - p);
  const realtimeCachedInTokens = monthlyInputTokens * (1 - b) * p;
  const batchUncachedInTokens = monthlyInputTokens * b * (1 - p);
  const batchCachedInTokens = monthlyInputTokens * b * p;

  const realtimeOutTokens = monthlyOutputTokens * (1 - b);
  const batchOutTokens = monthlyOutputTokens * b;

  // Determine conservative rate for the overlapping (Batch AND Cached) slice
  let batchCachedInRate = cachedRate;
  if (batchSupported && rates.batchInputPerM !== null) {
    if (!model.allowsBatchWithCaching) {
      // Provider prohibits stacking (e.g., Groq): never charge more than cached rate, never stack discounts
      batchCachedInRate = Math.min(rates.batchInputPerM, cachedRate);
    } else if (rates.batchCachedInputPerM !== null) {
      // Explicit provider batch-cached rate (e.g., OpenAI 50% of cached), conservatively preserving 15% write/miss margin
      const blendedBatchCached = 0.85 * rates.batchCachedInputPerM + 0.15 * rates.batchInputPerM;
      batchCachedInRate = Math.min(cachedRate, blendedBatchCached);
    } else {
      // Best-effort batch caching (Anthropic, Gemini, Mistral): use single best discount, never multiply both
      batchCachedInRate = Math.min(rates.batchInputPerM, cachedRate);
    }
  }

  const inputCost =
    (realtimeUncachedInTokens / 1_000_000) * rates.inputPerM +
    (realtimeCachedInTokens / 1_000_000) * cachedRate +
    (batchUncachedInTokens / 1_000_000) * (rates.batchInputPerM ?? rates.inputPerM) +
    (batchCachedInTokens / 1_000_000) * batchCachedInRate;

  const outputCost =
    (realtimeOutTokens / 1_000_000) * rates.outputPerM +
    (batchOutTokens / 1_000_000) * (rates.batchOutputPerM ?? rates.outputPerM);

  let batchReason: string;
  if (!enableBatch || rawBatchShare <= 0) {
    batchReason = 'Batch share is 0%; all traffic runs synchronously.';
  } else if (!model.supportsBatch || rates.batchInputPerM === null || rates.batchOutputPerM === null) {
    batchReason = `${model.displayName} does not offer an asynchronous Batch API; 0 batch savings applied.`;
  } else if (p > 0) {
    batchReason = `Applied Batch pricing to ${Math.round(b * 100)}% of traffic without double-counting the ${Math.round(p * 100)}% cached prefix (conservative intersection used).`;
  } else {
    const batchPct =
      rates.inputPerM > 0 && rates.batchInputPerM !== null
        ? Math.round((1 - rates.batchInputPerM / rates.inputPerM) * 100)
        : 0;
    batchReason = `Applied ${model.provider} Batch API (~${batchPct}% off: $${rates.batchInputPerM?.toFixed(3)} in / $${rates.batchOutputPerM?.toFixed(3)} out per 1M) to ${Math.round(b * 100)}% asynchronous requests.`;
  }

  return {
    totalCost: inputCost + outputCost,
    batchApplied: b > 0,
    batchReason,
  };
}
