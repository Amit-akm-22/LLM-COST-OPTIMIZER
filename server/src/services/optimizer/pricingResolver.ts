import type { DeepSeekTrafficProfile, ModelPricingEntry } from '../../types/domain.js';

/**
 * DeepSeek peak hours: 01:00-04:00 & 06:00-10:00 UTC (7 hours/day),
 * Monday-Friday (35 hours out of 168 hours/week = 20.8333%).
 */
const DEEPSEEK_PEAK_WEEKLY_SHARE = 35 / 168;

export interface ResolvedModelRates {
  isPriced: boolean;
  unpricedReason: string | null;
  inputPerM: number;
  outputPerM: number;
  cachedInputPerM: number | null;
  cacheWritePerM: number | null;
  batchInputPerM: number | null;
  batchOutputPerM: number | null;
  batchCachedInputPerM: number | null;
  appliedConditions: string[];
}

export function resolveEffectiveRates(
  model: ModelPricingEntry,
  avgInputTokens: number,
  deepseekProfile: DeepSeekTrafficProfile = 'off_peak',
): ResolvedModelRates {
  if (model.inputPricePerMillion === null || model.outputPricePerMillion === null) {
    return {
      isPriced: false,
      unpricedReason: model.pricingNotes,
      inputPerM: 0,
      outputPerM: 0,
      cachedInputPerM: null,
      cacheWritePerM: null,
      batchInputPerM: null,
      batchOutputPerM: null,
      batchCachedInputPerM: null,
      appliedConditions: ['Public pricing unavailable (Enterprise Contact Sales)'],
    };
  }

  let inputPerM = model.inputPricePerMillion;
  let outputPerM = model.outputPricePerMillion;
  let cachedInputPerM = model.cachedInputPricePerMillion;
  let cacheWritePerM = model.cacheWrite5mPricePerMillion;
  let batchInputPerM = model.batchInputPricePerMillion;
  let batchOutputPerM = model.batchOutputPricePerMillion;
  let batchCachedInputPerM = model.batchCachedInputPricePerMillion;
  const appliedConditions: string[] = [];

  // Apply DeepSeek Peak vs Off-Peak schedule when relevant
  if (
    model.provider === 'DeepSeek' &&
    model.peakInputPricePerMillion !== null &&
    model.peakOutputPricePerMillion !== null
  ) {
    if (deepseekProfile === 'peak') {
      inputPerM = model.peakInputPricePerMillion;
      outputPerM = model.peakOutputPricePerMillion;
      cachedInputPerM = model.peakCachedInputPricePerMillion;
      appliedConditions.push('DeepSeek peak-hour rates applied (2x off-peak)');
    } else if (deepseekProfile === 'blended') {
      const peakWeight = DEEPSEEK_PEAK_WEEKLY_SHARE;
      const offWeight = 1 - peakWeight;
      inputPerM = inputPerM * offWeight + model.peakInputPricePerMillion * peakWeight;
      outputPerM = outputPerM * offWeight + model.peakOutputPricePerMillion * peakWeight;
      if (cachedInputPerM !== null && model.peakCachedInputPricePerMillion !== null) {
        cachedInputPerM =
          cachedInputPerM * offWeight + model.peakCachedInputPricePerMillion * peakWeight;
      }
      appliedConditions.push('DeepSeek 24/7 blended peak/off-peak rates applied (20.8% peak)');
    } else {
      appliedConditions.push('DeepSeek off-peak baseline rates applied');
    }
  }

  // Apply long-context threshold multipliers (e.g., OpenAI >272K, Gemini >200K)
  if (
    model.longContextThresholdTokens !== null &&
    avgInputTokens > model.longContextThresholdTokens
  ) {
    const inMult = model.longContextInputMultiplier ?? 1;
    const outMult = model.longContextOutputMultiplier ?? 1;
    inputPerM *= inMult;
    outputPerM *= outMult;
    if (cachedInputPerM !== null) {
      cachedInputPerM *= inMult;
    }
    if (cacheWritePerM !== null) {
      cacheWritePerM *= inMult;
    }
    if (batchInputPerM !== null) {
      batchInputPerM *= inMult;
    }
    if (batchOutputPerM !== null) {
      batchOutputPerM *= outMult;
    }
    if (batchCachedInputPerM !== null) {
      batchCachedInputPerM *= inMult;
    }
    appliedConditions.push(
      `Long-context tier triggered (avg input > ${model.longContextThresholdTokens.toLocaleString()} tokens: ${inMult}x input, ${outMult}x output)`,
    );
  }

  return {
    isPriced: true,
    unpricedReason: null,
    inputPerM,
    outputPerM,
    cachedInputPerM,
    cacheWritePerM,
    batchInputPerM,
    batchOutputPerM,
    batchCachedInputPerM,
    appliedConditions,
  };
}

export function computeBaselineTokenCost(
  rates: ResolvedModelRates,
  monthlyInputTokens: number,
  monthlyOutputTokens: number,
): number {
  if (!rates.isPriced) {
    return 0;
  }
  return (
    (monthlyInputTokens / 1_000_000) * rates.inputPerM +
    (monthlyOutputTokens / 1_000_000) * rates.outputPerM
  );
}
