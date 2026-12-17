import {
  formatQualityTierLabel,
  getCapabilityScore,
  getRequiredCapabilityScore,
  MODEL_BENCHMARK_PROFILES,
} from '../../data/benchmarkTiers.js';
import { MODEL_CATALOGUE } from '../../data/modelCatalogue.js';
import type {
  CapabilityScore,
  ModelComparisonOption,
  ModelPricingEntry,
  QualityRequirement,
  TaskType,
  WorkloadLineInput,
} from '../../types/domain.js';
import { computeBaselineTokenCost, resolveEffectiveRates } from './pricingResolver.js';

export interface DowngradeSelection {
  selectedModel: ModelPricingEntry;
  downgraded: boolean;
  downgradedBaselineCost: number;
  reason: string;
  qualityTradeOff: string;
  topThreeModels: ModelComparisonOption[];
}

function formatInlineUsd(amount: number): string {
  if (amount > 0 && amount < 0.01) {
    return `$${amount.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')} (below $0.01)`;
  }
  return `$${amount.toFixed(2)}`;
}

export function getPrimaryRequiredScore(
  taskType: TaskType,
  qualityRequirement: QualityRequirement,
): 1 | 2 | 3 {
  // Complex multi-step agents under "Good enough" keep a Frontier anchor for complex paths
  // so smart routing can split routine sub-calls safely without risking agent reliability.
  if (qualityRequirement === 'good_enough' && taskType === 'agentic_multi_step') {
    return 3;
  }
  return getRequiredCapabilityScore(qualityRequirement);
}

export function selectDowngradeAndTopThree(params: {
  workload: WorkloadLineInput;
  currentModel: ModelPricingEntry;
  currentBaselineCost: number | null;
  preferSameProvider: boolean;
}): DowngradeSelection {
  const { workload, currentModel, currentBaselineCost, preferSameProvider } = params;
  const monthlyInputTokens = workload.requestsPerMonth * workload.avgInputTokens;
  const monthlyOutputTokens = workload.requestsPerMonth * workload.avgOutputTokens;
  const requiredScore = getPrimaryRequiredScore(workload.taskType, workload.qualityRequirement);

  const candidates = MODEL_CATALOGUE.filter((candidate) => {
    if (candidate.pricingStatus !== 'active') {
      return false;
    }
    if (candidate.inputPricePerMillion === null || candidate.outputPricePerMillion === null) {
      return false;
    }
    if (preferSameProvider && candidate.provider !== currentModel.provider) {
      return false;
    }
    // Check context window fits single-request input tokens
    if (workload.avgInputTokens > candidate.contextWindow) {
      return false;
    }
    const score = getCapabilityScore(candidate.modelId, workload.taskType);
    return score >= requiredScore;
  });

  const scored = candidates
    .map((candidate) => {
      const rates = resolveEffectiveRates(
        candidate,
        workload.avgInputTokens,
        workload.deepseekTrafficProfile ?? 'off_peak',
      );
      const estimatedMonthlyCost = computeBaselineTokenCost(
        rates,
        monthlyInputTokens,
        monthlyOutputTokens,
      );
      const score = getCapabilityScore(candidate.modelId, workload.taskType);
      return {
        model: candidate,
        rates,
        estimatedMonthlyCost,
        score,
      };
    })
    .sort((a, b) => {
      const costDiff = a.estimatedMonthlyCost - b.estimatedMonthlyCost;
      if (Math.abs(costDiff) > 1e-9) {
        return costDiff;
      }
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.rates.outputPerM - b.rates.outputPerM;
    });

  const topThreeModels: ModelComparisonOption[] = scored.slice(0, 3).map((item) => {
    const profile = MODEL_BENCHMARK_PROFILES[item.model.modelId];
    const delta =
      currentBaselineCost !== null ? item.estimatedMonthlyCost - currentBaselineCost : null;
    const tierLabel = formatQualityTierLabel(item.score as CapabilityScore);

    let recReason: string;
    if (item.model.modelId === currentModel.modelId) {
      recReason = 'Current model is already among the lowest-cost compliant options.';
    } else if (delta !== null && delta < -1e-9) {
      recReason = `Saves ${formatInlineUsd(Math.abs(delta))}/mo at your exact ${workload.avgInputTokens}:${workload.avgOutputTokens} token ratio within ${tierLabel.toLowerCase()} eligibility.`;
    } else {
      recReason = `Meets ${tierLabel.toLowerCase()} requirements for ${workload.taskType.replace(/_/g, ' ')}.`;
    }

    return {
      provider: item.model.provider,
      modelId: item.model.modelId,
      displayName: item.model.displayName,
      category: item.model.category,
      pricingStatus: item.model.pricingStatus,
      inputPricePerMillion: item.rates.inputPerM,
      outputPricePerMillion: item.rates.outputPerM,
      estimatedMonthlyCost: item.estimatedMonthlyCost,
      costDeltaFromCurrent: delta,
      qualityTierLabel: tierLabel,
      capabilityScore: item.score,
      advantages: profile?.advantages ?? [],
      tradeOff: profile?.tradeOffs ?? 'Verify quality on your evaluation set before cutover.',
      recommendationReason: recReason,
    };
  });

  const bestCandidate = scored[0];

  // If current model has no public pricing, recommend best candidate for comparison but keep baseline unavailable
  if (currentBaselineCost === null) {
    return {
      selectedModel: bestCandidate ? bestCandidate.model : currentModel,
      downgraded: false,
      downgradedBaselineCost: 0,
      reason: bestCandidate
        ? `${currentModel.displayName} uses Enterprise Contact Sales pricing (null). Closest benchmark-compliant public model is ${bestCandidate.model.displayName}.`
        : `${currentModel.displayName} has unavailable public pricing.`,
      qualityTradeOff:
        MODEL_BENCHMARK_PROFILES[bestCandidate?.model.modelId ?? currentModel.modelId]?.tradeOffs ??
        'Request enterprise rate card to compute exact current baseline.',
      topThreeModels,
    };
  }

  // Only downgrade if an active compliant model is strictly cheaper than current baseline
  if (
    bestCandidate &&
    bestCandidate.model.modelId !== currentModel.modelId &&
    bestCandidate.estimatedMonthlyCost < currentBaselineCost - 1e-9
  ) {
    const profile = MODEL_BENCHMARK_PROFILES[bestCandidate.model.modelId];
    const currentScore = getCapabilityScore(currentModel.modelId, workload.taskType);
    const stepDownNote =
      currentScore > bestCandidate.score
        ? `Steps from ${formatQualityTierLabel(currentScore)} (tier ${currentScore}) on ${currentModel.displayName} to ${formatQualityTierLabel(bestCandidate.score)} (tier ${bestCandidate.score}) on ${bestCandidate.model.displayName} — acceptable under your selected quality tier, not equivalent Frontier capability.`
        : `Switches from ${currentModel.displayName} (tier ${currentScore}) to ${bestCandidate.model.displayName} (tier ${bestCandidate.score}) for ${workload.taskType.replace(/_/g, ' ')} at lower token rates.`;
    return {
      selectedModel: bestCandidate.model,
      downgraded: true,
      downgradedBaselineCost: bestCandidate.estimatedMonthlyCost,
      reason: stepDownNote,
      qualityTradeOff:
        profile?.tradeOffs ?? 'Monitor output evaluations during gradual traffic shadow-testing.',
      topThreeModels,
    };
  }

  const currentProfile = MODEL_BENCHMARK_PROFILES[currentModel.modelId];
  return {
    selectedModel: currentModel,
    downgraded: false,
    downgradedBaselineCost: currentBaselineCost,
    reason: preferSameProvider
      ? `${currentModel.displayName} is already the cheapest ${currentModel.provider} model meeting your quality bar.`
      : `${currentModel.displayName} is already the lowest-cost active model meeting your quality requirement.`,
    qualityTradeOff:
      currentProfile?.tradeOffs ?? 'No quality trade-off because current model is retained.',
    topThreeModels,
  };
}
