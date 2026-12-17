import {
  getCapabilityScore,
  getRequiredCapabilityScore,
} from '../../data/benchmarkTiers.js';
import { MODEL_CATALOGUE } from '../../data/modelCatalogue.js';
import type {
  ModelPricingEntry,
  RoutingSimulationDetail,
  TaskType,
  WorkloadLineInput,
} from '../../types/domain.js';
import { computeDisjointPartitionCost } from './batchCalculator.js';
import { evaluatePromptCaching } from './cachingCalculator.js';
import { resolveEffectiveRates } from './pricingResolver.js';

const EASY_TRAFFIC_SHARE_BY_TASK: Record<TaskType, number> = {
  classification_extraction: 0.4,
  chat: 0.35,
  rag_qa: 0.3,
  summarization: 0.3,
  code_generation: 0.25,
  agentic_multi_step: 0.35,
};

export interface RoutingResult {
  postRoutingCost: number;
  detail: RoutingSimulationDetail;
}

/**
 * Deterministic Smart Routing simulation:
 * Routes only a documented easy percentage of REAL-TIME (non-batch) requests
 * to a strictly cheaper active GA model that STILL satisfies the quality requirement,
 * computing the cost of BOTH traffic portions independently.
 */
export function simulateSmartRouting(params: {
  workload: WorkloadLineInput;
  primaryModel: ModelPricingEntry;
  postBatchCost: number;
  preferSameProvider: boolean;
  candidatePool?: ModelPricingEntry[];
}): RoutingResult {
  const { workload, primaryModel, postBatchCost, preferSameProvider, candidatePool } = params;
  const monthlyInputTokens = workload.requestsPerMonth * workload.avgInputTokens;
  const monthlyOutputTokens = workload.requestsPerMonth * workload.avgOutputTokens;
  const batchShare = Math.max(0, Math.min(1, workload.batchableShare / 100));
  const realtimeFraction = 1 - batchShare;

  if (realtimeFraction <= 0 || workload.requestsPerMonth <= 0) {
    return {
      postRoutingCost: postBatchCost,
      detail: {
        applied: false,
        primaryModelId: primaryModel.modelId,
        primaryModelName: primaryModel.displayName,
        primarySharePercent: 100,
        primarySliceCost: postBatchCost,
        routedModelId: null,
        routedModelName: null,
        routedProvider: null,
        routedTrafficSharePercent: 0,
        routedSliceCost: null,
        reason:
          workload.requestsPerMonth <= 0
            ? 'Zero monthly requests; routing is not applicable.'
            : 'All traffic is batched asynchronously; real-time routing does not apply.',
      },
    };
  }

  const requiredScore = getRequiredCapabilityScore(workload.qualityRequirement);
  const easyShareOfRealtime = EASY_TRAFFIC_SHARE_BY_TASK[workload.taskType];
  const effectiveRoutedShare = realtimeFraction * easyShareOfRealtime;

  const routedInputTokens = monthlyInputTokens * effectiveRoutedShare;
  const routedOutputTokens = monthlyOutputTokens * effectiveRoutedShare;

  const primaryRates = resolveEffectiveRates(
    primaryModel,
    workload.avgInputTokens,
    workload.deepseekTrafficProfile ?? 'off_peak',
  );
  const primaryCaching = evaluatePromptCaching(
    primaryModel,
    primaryRates,
    workload.avgInputTokens,
    workload.repeatedPrefixShare,
    workload.requestsPerMonth,
  );

  // Baseline uncached standard cost on the routed slice under identical pricing conditions
  const primaryStandardSliceCost =
    (routedInputTokens / 1_000_000) * primaryRates.inputPerM +
    (routedOutputTokens / 1_000_000) * primaryRates.outputPerM;

  // Actual post-caching real-time cost paid by this slice inside postBatchCost (prevents double-counting Stage 2 caching)
  const primaryEasySliceCost = computeDisjointPartitionCost({
    model: primaryModel,
    rates: primaryRates,
    caching: primaryCaching,
    monthlyInputTokens: routedInputTokens,
    monthlyOutputTokens: routedOutputTokens,
    batchableSharePercent: 0,
    enableBatch: false,
  }).totalCost;

  const eligibleTargets = (candidatePool ?? MODEL_CATALOGUE).filter((candidate) => {
    if (candidate.pricingStatus !== 'active') {
      return false;
    }
    if (candidate.modelId === primaryModel.modelId) {
      return false;
    }
    if (candidate.inputPricePerMillion === null || candidate.outputPricePerMillion === null) {
      return false;
    }
    if (preferSameProvider && candidate.provider !== primaryModel.provider) {
      return false;
    }
    if (workload.avgInputTokens > candidate.contextWindow) {
      return false;
    }
    return getCapabilityScore(candidate.modelId, workload.taskType) >= requiredScore;
  });

  const formatRate = (rate: number) =>
    rate < 0.01 ? rate.toFixed(4) : rate.toFixed(3).replace(/0$/, '');

  let bestTarget: { model: ModelPricingEntry; sliceCost: number } | null = null;
  let closestNonCheaperCandidate: {
    model: ModelPricingEntry;
    inputPerM: number;
    outputPerM: number;
    standardCost: number;
  } | null = null;

  for (const target of eligibleTargets) {
    const targetRates = resolveEffectiveRates(
      target,
      workload.avgInputTokens,
      workload.deepseekTrafficProfile ?? 'off_peak',
    );
    const targetStandardSliceCost =
      (routedInputTokens / 1_000_000) * targetRates.inputPerM +
      (routedOutputTokens / 1_000_000) * targetRates.outputPerM;

    if (
      !closestNonCheaperCandidate ||
      targetStandardSliceCost < closestNonCheaperCandidate.standardCost
    ) {
      closestNonCheaperCandidate = {
        model: target,
        inputPerM: targetRates.inputPerM,
        outputPerM: targetRates.outputPerM,
        standardCost: targetStandardSliceCost,
      };
    }

    // Rule 1 & 2: Candidate MUST be strictly cheaper on actual input/output prices under identical conditions
    if (targetStandardSliceCost >= primaryStandardSliceCost - 1e-9) {
      continue;
    }

    // Compare cache parity cleanly: apply caching to target ONLY when primary already received caching in Stage 2
    // so routing never invents savings via unmatched cache arbitrage.
    const targetCaching = primaryCaching.eligible
      ? evaluatePromptCaching(
          target,
          targetRates,
          workload.avgInputTokens,
          workload.repeatedPrefixShare,
          workload.requestsPerMonth * effectiveRoutedShare,
        )
      : {
          eligible: false,
          effectivePrefixShare: 0,
          effectiveCachedInputPerM: targetRates.inputPerM,
          reason: 'Evaluated under standard uncached parity matching primary model.',
        };

    const targetSliceCost = computeDisjointPartitionCost({
      model: target,
      rates: targetRates,
      caching: targetCaching,
      monthlyInputTokens: routedInputTokens,
      monthlyOutputTokens: routedOutputTokens,
      batchableSharePercent: 0,
      enableBatch: false,
    }).totalCost;

    // Candidate must ALSO remain strictly cheaper after matching post-caching accounting
    if (targetSliceCost < primaryEasySliceCost - 1e-9) {
      if (!bestTarget || targetSliceCost < bestTarget.sliceCost) {
        bestTarget = { model: target, sliceCost: targetSliceCost };
      }
    }
  }

  if (!bestTarget) {
    const routedCandidatePct = Math.round(effectiveRoutedShare * 1000) / 10;
    const primaryRemainPct = Math.round((100 - routedCandidatePct) * 10) / 10;
    const nonCheaperReason = closestNonCheaperCandidate
      ? `Evaluated ${primaryRemainPct}% / ${routedCandidatePct}% split against ${closestNonCheaperCandidate.model.displayName} ($${formatRate(closestNonCheaperCandidate.inputPerM)}/$${formatRate(closestNonCheaperCandidate.outputPerM)} per 1M), which is not cheaper than ${primaryModel.displayName} ($${formatRate(primaryRates.inputPerM)}/$${formatRate(primaryRates.outputPerM)} per 1M) under identical pricing conditions; 100% stays on ${primaryModel.displayName} ($0 routing savings).`
      : 'No cheaper active model satisfies your quality requirement for partial traffic routing; 100% stays on primary model ($0 routing savings).';

    return {
      postRoutingCost: postBatchCost,
      detail: {
        applied: false,
        primaryModelId: primaryModel.modelId,
        primaryModelName: primaryModel.displayName,
        primarySharePercent: 100,
        primarySliceCost: postBatchCost,
        routedModelId: null,
        routedModelName: null,
        routedProvider: null,
        routedTrafficSharePercent: 0,
        routedSliceCost: null,
        reason: nonCheaperReason,
      },
    };
  }

  const remainingPrimarySliceCost = Math.max(0, postBatchCost - primaryEasySliceCost);
  const postRoutingCost = remainingPrimarySliceCost + bestTarget.sliceCost;
  const routedPercent = Math.round(effectiveRoutedShare * 1000) / 10;
  const primaryPercent = Math.round((100 - routedPercent) * 10) / 10;

  const fmtCost = (amt: number): string =>
    amt > 0 && amt < 0.01 ? `$${amt.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')}` : `$${amt.toFixed(2)}`;

  const bestTargetRates = resolveEffectiveRates(
    bestTarget.model,
    workload.avgInputTokens,
    workload.deepseekTrafficProfile ?? 'off_peak',
  );

  return {
    postRoutingCost,
    detail: {
      applied: true,
      primaryModelId: primaryModel.modelId,
      primaryModelName: primaryModel.displayName,
      primarySharePercent: primaryPercent,
      primarySliceCost: remainingPrimarySliceCost,
      routedModelId: bestTarget.model.modelId,
      routedModelName: bestTarget.model.displayName,
      routedProvider: bestTarget.model.provider,
      routedTrafficSharePercent: routedPercent,
      routedSliceCost: bestTarget.sliceCost,
      reason: `Routes ${Math.round(easyShareOfRealtime * 100)}% of real-time traffic (${routedPercent}% of total traffic -> ${fmtCost(bestTarget.sliceCost)}/mo at $${formatRate(bestTargetRates.inputPerM)}/$${formatRate(bestTargetRates.outputPerM)} per 1M) to ${bestTarget.model.displayName}, keeping ${primaryPercent}% (${fmtCost(remainingPrimarySliceCost)}/mo at $${formatRate(primaryRates.inputPerM)}/$${formatRate(primaryRates.outputPerM)} per 1M) on ${primaryModel.displayName}.`,
    },
  };
}
