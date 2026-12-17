import type { ModelPricingEntry } from '../../types/domain.js';
import type { ResolvedModelRates } from './pricingResolver.js';

/**
 * Conservative documented prompt-caching hit ratio:
 * 85% of repeated-prefix requests hit an active cache entry, while 15% pay
 * cache-write / cold-start refresh rates (never assuming 100% cache hit).
 */
export const CONSERVATIVE_CACHE_HIT_EFFICIENCY = 0.85;

export interface CachingEvaluation {
  eligible: boolean;
  effectivePrefixShare: number;
  effectiveCachedInputPerM: number;
  reason: string;
}

export function evaluatePromptCaching(
  model: ModelPricingEntry,
  rates: ResolvedModelRates,
  avgInputTokens: number,
  repeatedPrefixSharePercent: number,
  requestsPerMonth: number,
): CachingEvaluation {
  const share = Math.max(0, Math.min(1, repeatedPrefixSharePercent / 100));

  if (!rates.isPriced) {
    return {
      eligible: false,
      effectivePrefixShare: 0,
      effectiveCachedInputPerM: 0,
      reason: 'Model pricing unavailable; prompt caching cannot be estimated.',
    };
  }

  if (requestsPerMonth <= 0 || avgInputTokens <= 0 || share <= 0) {
    return {
      eligible: false,
      effectivePrefixShare: 0,
      effectiveCachedInputPerM: rates.inputPerM,
      reason: 'No repeated-prefix token volume eligible for prompt caching.',
    };
  }

  if (!model.supportsCaching || rates.cachedInputPerM === null) {
    return {
      eligible: false,
      effectivePrefixShare: 0,
      effectiveCachedInputPerM: rates.inputPerM,
      reason: `Although repeated-prefix share is ${Math.round(share * 100)}%, ${model.displayName} does not publish a cached-input price in official ${model.provider} documentation (cached rate is null), so caching yields $0.`,
    };
  }

  const repeatedTokensPerRequest = avgInputTokens * share;
  const minTokens = model.minCacheTokens ?? 0;

  if (repeatedTokensPerRequest < minTokens) {
    return {
      eligible: false,
      effectivePrefixShare: 0,
      effectiveCachedInputPerM: rates.inputPerM,
      reason: `Repeated prefix (${Math.round(repeatedTokensPerRequest).toLocaleString('en-US')} tokens) is below ${model.displayName}'s ${minTokens.toLocaleString('en-US')}-token caching minimum, so caching yields $0.`,
    };
  }

  const writeOrFallbackRate = rates.cacheWritePerM ?? rates.inputPerM;
  const blendedCachedRate =
    CONSERVATIVE_CACHE_HIT_EFFICIENCY * rates.cachedInputPerM +
    (1 - CONSERVATIVE_CACHE_HIT_EFFICIENCY) * writeOrFallbackRate;

  // Never let cache overhead exceed standard input pricing
  const effectiveCachedInputPerM = Math.min(rates.inputPerM, blendedCachedRate);

  const writeNote =
    rates.cacheWritePerM !== null
      ? `including 15% 5-minute cache-write amortization ($${rates.cacheWritePerM.toFixed(3)}/1M)`
      : 'assuming 85% cache hit efficiency (15% cold-prefix refresh at standard input)';

  return {
    eligible: true,
    effectivePrefixShare: share,
    effectiveCachedInputPerM,
    reason: `Applied ${Math.round(share * 100)}% repeated prefix against $${rates.cachedInputPerM.toFixed(3)}/1M cached rate, ${writeNote}.`,
  };
}
