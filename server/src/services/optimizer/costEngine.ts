import { BRANDING } from '../../config/branding.js';
import {
  findModelById,
  PRICING_CATALOGUE_VERSION,
  PRICING_VERIFIED_DATE,
} from '../../data/modelCatalogue.js';
import type {
  OptimizationAnalysisResult,
  OptimizationStageDetail,
  WorkloadLineInput,
  WorkloadOptimizationResult,
} from '../../types/domain.js';
import { computeDisjointPartitionCost } from './batchCalculator.js';
import { evaluatePromptCaching } from './cachingCalculator.js';
import { selectDowngradeAndTopThree } from './downgradeSelector.js';
import { computeBaselineTokenCost, resolveEffectiveRates } from './pricingResolver.js';
import { simulateSmartRouting } from './routingSimulator.js';

export interface AnalyzeOptions {
  preferSameProvider?: boolean;
  enableModelDowngrade?: boolean;
  enableSmartRouting?: boolean;
  enableCommittedCapacity?: boolean;
}

function cleanFloat(value: number): number {
  if (Math.abs(value) < 1e-12) {
    return 0;
  }
  return Number(value.toPrecision(12));
}

function formatMonthlyUsd(value: number): string {
  if (value > 0 && value < 0.01) {
    return `$${value.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')}/mo (below $0.01)`;
  }
  return `$${value.toFixed(2)}/mo`;
}

function roundDisplayPct(savings: number, baseline: number): number {
  if (baseline <= 0) {
    return 0;
  }
  return Math.round((savings / baseline) * 1000) / 10;
}

function analyzeSingleWorkload(
  workload: WorkloadLineInput,
  opts: Required<AnalyzeOptions>,
): WorkloadOptimizationResult {
  const currentModel = findModelById(workload.modelId);
  if (!currentModel) {
    throw new Error(
      `Unknown model ID "${workload.modelId}" in workload "${workload.label}". Please choose a verified model from the catalogue.`,
    );
  }

  const monthlyInputTokens = workload.requestsPerMonth * workload.avgInputTokens;
  const monthlyOutputTokens = workload.requestsPerMonth * workload.avgOutputTokens;
  const trafficProfile = workload.deepseekTrafficProfile ?? 'off_peak';
  const qualityRequirementInferred = Boolean(
    workload.estimatedFields?.includes('qualityRequirement'),
  );

  // Step 0: Baseline cost on current model (unrounded intermediate precision)
  const currentRates = resolveEffectiveRates(currentModel, workload.avgInputTokens, trafficProfile);
  const currentBaselineCost = currentRates.isPriced
    ? computeBaselineTokenCost(currentRates, monthlyInputTokens, monthlyOutputTokens)
    : null;

  const topOptions = selectDowngradeAndTopThree({
    workload,
    currentModel,
    currentBaselineCost,
    preferSameProvider: opts.preferSameProvider,
  });

  if (currentBaselineCost === null) {
    return {
      workloadId: workload.id,
      label: workload.label,
      requestsPerMonth: workload.requestsPerMonth,
      avgInputTokens: workload.avgInputTokens,
      avgOutputTokens: workload.avgOutputTokens,
      taskType: workload.taskType,
      qualityRequirement: workload.qualityRequirement,
      qualityRequirementInferred,
      requestedModelName: workload.requestedModelName ?? null,
      currentProvider: currentModel.provider,
      currentModelId: currentModel.modelId,
      currentModelName: currentModel.displayName,
      currentPricingStatus: currentModel.pricingStatus,
      hasUnpricedCurrentModel: true,
      unpricedReason: currentRates.unpricedReason,
      monthlyInputTokens,
      monthlyOutputTokens,
      recommendedProvider: topOptions.selectedModel.provider,
      recommendedModelId: topOptions.selectedModel.modelId,
      recommendedModelName: topOptions.selectedModel.displayName,
      recommendationReason: topOptions.reason,
      qualityTradeOff: topOptions.qualityTradeOff,
      steps: {
        baselineCost: null,
        afterDowngradeCost: null,
        afterCachingCost: null,
        afterBatchCost: null,
        afterRoutingCost: null,
        afterCommittedCapacityCost: null,
        downgradeSavings: 0,
        cachingSavings: 0,
        batchSavings: 0,
        routingSavings: 0,
        committedCapacitySavings: 0,
        totalSavings: 0,
        stageDetails: [],
      },
      leverNotes: {
        downgrade: topOptions.reason,
        caching: 'Unavailable without a priced current baseline.',
        batch: 'Unavailable without a priced current baseline.',
        routing: 'Unavailable without a priced current baseline.',
        committedCapacity: BRANDING.committedCapacityDisclaimer,
      },
      actionableRecommendations: [],
      nonApplicableLevers: [
        {
          lever: 'Baseline & Optimizations',
          reason:
            'Current model uses Enterprise Contact Sales pricing (null); request your contract rate or select a priced model.',
        },
      ],
      routingDetail: {
        applied: false,
        primaryModelId: currentModel.modelId,
        primaryModelName: currentModel.displayName,
        primarySharePercent: 100,
        primarySliceCost: null,
        routedModelId: null,
        routedModelName: null,
        routedProvider: null,
        routedTrafficSharePercent: 0,
        routedSliceCost: null,
        reason: 'Current model has unpublished Enterprise pricing (null).',
      },
      topThreeModels: topOptions.topThreeModels,
    };
  }

  // Step 1: Model downgrade (respecting enableModelDowngrade)
  const selectedModel = opts.enableModelDowngrade ? topOptions.selectedModel : currentModel;
  const selectedRates = resolveEffectiveRates(
    selectedModel,
    workload.avgInputTokens,
    trafficProfile,
  );
  const afterDowngradeCost = opts.enableModelDowngrade
    ? topOptions.downgradedBaselineCost
    : currentBaselineCost;
  const downgradeSavings = Math.max(0, currentBaselineCost - afterDowngradeCost);
  const downgradeNote = opts.enableModelDowngrade
    ? topOptions.reason
    : 'Model downgrade disabled; kept current model as baseline.';

  // Step 2: Prompt caching applied strictly to selectedModel input tokens
  const caching = evaluatePromptCaching(
    selectedModel,
    selectedRates,
    workload.avgInputTokens,
    workload.repeatedPrefixShare,
    workload.requestsPerMonth,
  );
  const afterCachingResult = computeDisjointPartitionCost({
    model: selectedModel,
    rates: selectedRates,
    caching,
    monthlyInputTokens,
    monthlyOutputTokens,
    batchableSharePercent: 0,
    enableBatch: false,
  });
  const afterCachingCost = afterCachingResult.totalCost;
  const cachingSavings = Math.max(0, afterDowngradeCost - afterCachingCost);

  // Step 3: Batch pricing applied across disjoint partitions (never double-counting caching)
  const afterBatchResult = computeDisjointPartitionCost({
    model: selectedModel,
    rates: selectedRates,
    caching,
    monthlyInputTokens,
    monthlyOutputTokens,
    batchableSharePercent: workload.batchableShare,
    enableBatch: true,
  });
  const afterBatchCost = afterBatchResult.totalCost;
  const batchSavings = Math.max(0, afterCachingCost - afterBatchCost);

  // Step 4: Smart routing on remaining real-time non-batch traffic
  const routing = opts.enableSmartRouting
    ? simulateSmartRouting({
        workload,
        primaryModel: selectedModel,
        postBatchCost: afterBatchCost,
        preferSameProvider: opts.preferSameProvider,
      })
    : {
        postRoutingCost: afterBatchCost,
        detail: {
          applied: false,
          primaryModelId: selectedModel.modelId,
          primaryModelName: selectedModel.displayName,
          primarySharePercent: 100,
          primarySliceCost: afterBatchCost,
          routedModelId: null,
          routedModelName: null,
          routedProvider: null,
          routedTrafficSharePercent: 0,
          routedSliceCost: null,
          reason: 'Smart routing disabled by user setting.',
        },
      };
  const afterRoutingCost = routing.postRoutingCost;
  const routingSavings = Math.max(0, afterBatchCost - afterRoutingCost);

  // Step 5: Meterline committed capacity assumption (flat 20% discount when enabled)
  const afterCommittedCapacityCost = opts.enableCommittedCapacity
    ? Math.max(0, afterRoutingCost * (1 - BRANDING.committedCapacityAssumedDiscount))
    : afterRoutingCost;
  const committedCapacitySavings = Math.max(0, afterRoutingCost - afterCommittedCapacityCost);
  const committedNote = opts.enableCommittedCapacity
    ? BRANDING.committedCapacityDisclaimer
    : 'Committed-capacity assumption disabled ($0 discount applied).';

  const totalSavings = Math.max(0, currentBaselineCost - afterCommittedCapacityCost);

  const stageDetails: OptimizationStageDetail[] = [
    {
      stageName: 'Baseline Spend',
      previousCost: null,
      appliedOptimization: `${currentModel.displayName} standard uncached rates`,
      eligiblePortion: `100% (${monthlyInputTokens.toLocaleString('en-US')} in / ${monthlyOutputTokens.toLocaleString('en-US')} out)`,
      savings: 0,
      newCost: cleanFloat(currentBaselineCost),
      note: `Computed from ${workload.requestsPerMonth.toLocaleString('en-US')} requests/mo × (${workload.avgInputTokens.toLocaleString('en-US')} in / ${workload.avgOutputTokens.toLocaleString('en-US')} out).`,
    },
    {
      stageName: 'Model Downgrade',
      previousCost: cleanFloat(currentBaselineCost),
      appliedOptimization:
        downgradeSavings > 0
          ? `Switch to ${selectedModel.displayName}`
          : `Retain ${selectedModel.displayName}`,
      eligiblePortion: '100% of workload tokens',
      savings: cleanFloat(downgradeSavings),
      newCost: cleanFloat(afterDowngradeCost),
      note: downgradeNote,
    },
    {
      stageName: 'Prompt Caching',
      previousCost: cleanFloat(afterDowngradeCost),
      appliedOptimization:
        cachingSavings > 0 ? `Cache read/write on ${selectedModel.displayName}` : 'None applied',
      eligiblePortion: caching.eligible
        ? `${workload.repeatedPrefixShare}% of input tokens (85% hit / 15% write)`
        : '0% eligible input prefix',
      savings: cleanFloat(cachingSavings),
      newCost: cleanFloat(afterCachingCost),
      note: caching.reason,
    },
    {
      stageName: 'Batch Processing',
      previousCost: cleanFloat(afterCachingCost),
      appliedOptimization:
        batchSavings > 0 ? `${selectedModel.provider} Batch API` : 'None applied',
      eligiblePortion: afterBatchResult.batchApplied
        ? `${workload.batchableShare}% async requests (disjoint from cache)`
        : '0% batchable requests',
      savings: cleanFloat(batchSavings),
      newCost: cleanFloat(afterBatchCost),
      note: afterBatchResult.batchReason,
    },
    {
      stageName: 'Smart Routing',
      previousCost: cleanFloat(afterBatchCost),
      appliedOptimization:
        routingSavings > 0 && routing.detail.routedModelName
          ? `Route ${routing.detail.routedTrafficSharePercent}% easy to ${routing.detail.routedModelName}`
          : 'None applied',
      eligiblePortion: routing.detail.applied
        ? `${routing.detail.routedTrafficSharePercent}% real-time traffic`
        : '0% routed',
      savings: cleanFloat(routingSavings),
      newCost: cleanFloat(afterRoutingCost),
      note: routing.detail.reason,
    },
    {
      stageName: 'Committed Capacity*',
      previousCost: cleanFloat(afterRoutingCost),
      appliedOptimization: opts.enableCommittedCapacity
        ? 'Assumed 20% committed discount (hypothetical)'
        : 'Disabled',
      eligiblePortion: opts.enableCommittedCapacity ? '100% of remaining spend' : '0% (disabled)',
      savings: cleanFloat(committedCapacitySavings),
      newCost: cleanFloat(afterCommittedCapacityCost),
      note: committedNote,
    },
  ];

  // Build data-driven recommendations ONLY from levers with real positive savings
  const actionableRecommendations: string[] = [];
  const nonApplicableLevers: Array<{ lever: string; reason: string }> = [];

  if (currentModel.pricingStatus === 'deprecated') {
    actionableRecommendations.push(
      `Migration notice: ${currentModel.displayName} is scheduled for shutdown on Jan 14, 2027; migrate to an active GA model.`,
    );
  }

  if (downgradeSavings > 1e-9) {
    actionableRecommendations.push(
      `Switch primary traffic from ${currentModel.displayName} to ${selectedModel.displayName} to save ${formatMonthlyUsd(downgradeSavings)} under your selected quality tier.`,
    );
  } else {
    nonApplicableLevers.push({ lever: 'Model Downgrade', reason: downgradeNote });
  }

  if (cachingSavings > 1e-9) {
    actionableRecommendations.push(
      `Enable prompt caching on ${selectedModel.displayName} (${workload.repeatedPrefixShare}% repeated prefix) to save ${formatMonthlyUsd(cachingSavings)}.`,
    );
  } else {
    nonApplicableLevers.push({ lever: 'Prompt Caching', reason: caching.reason });
  }

  if (batchSavings > 1e-9) {
    actionableRecommendations.push(
      `Route ${workload.batchableShare}% asynchronous traffic through ${selectedModel.provider}'s Batch API to save ${formatMonthlyUsd(batchSavings)}.`,
    );
  } else {
    nonApplicableLevers.push({
      lever: 'Batch Processing',
      reason: afterBatchResult.batchReason,
    });
  }

  if (routingSavings > 1e-9 && routing.detail.routedModelName) {
    actionableRecommendations.push(
      `Use deterministic smart routing (${routing.detail.routedTrafficSharePercent}% easy traffic on ${routing.detail.routedModelName}, ${routing.detail.primarySharePercent}% on ${routing.detail.primaryModelName}) to save ${formatMonthlyUsd(routingSavings)}.`,
    );
  } else {
    nonApplicableLevers.push({ lever: 'Smart Routing', reason: routing.detail.reason });
  }

  if (!opts.enableCommittedCapacity) {
    nonApplicableLevers.push({
      lever: 'Committed Capacity',
      reason: committedNote,
    });
  }

  return {
    workloadId: workload.id,
    label: workload.label,
    requestsPerMonth: workload.requestsPerMonth,
    avgInputTokens: workload.avgInputTokens,
    avgOutputTokens: workload.avgOutputTokens,
    taskType: workload.taskType,
    qualityRequirement: workload.qualityRequirement,
    qualityRequirementInferred,
    requestedModelName: workload.requestedModelName ?? null,
    currentProvider: currentModel.provider,
    currentModelId: currentModel.modelId,
    currentModelName: currentModel.displayName,
    currentPricingStatus: currentModel.pricingStatus,
    hasUnpricedCurrentModel: false,
    unpricedReason: null,
    monthlyInputTokens,
    monthlyOutputTokens,
    recommendedProvider: selectedModel.provider,
    recommendedModelId: selectedModel.modelId,
    recommendedModelName: selectedModel.displayName,
    recommendationReason: downgradeNote,
    qualityTradeOff: opts.enableModelDowngrade
      ? topOptions.qualityTradeOff
      : 'Original model kept; no downgrade trade-off.',
    steps: {
      baselineCost: cleanFloat(currentBaselineCost),
      afterDowngradeCost: cleanFloat(afterDowngradeCost),
      afterCachingCost: cleanFloat(afterCachingCost),
      afterBatchCost: cleanFloat(afterBatchCost),
      afterRoutingCost: cleanFloat(afterRoutingCost),
      afterCommittedCapacityCost: cleanFloat(afterCommittedCapacityCost),
      downgradeSavings: cleanFloat(downgradeSavings),
      cachingSavings: cleanFloat(cachingSavings),
      batchSavings: cleanFloat(batchSavings),
      routingSavings: cleanFloat(routingSavings),
      committedCapacitySavings: cleanFloat(committedCapacitySavings),
      totalSavings: cleanFloat(totalSavings),
      stageDetails,
    },
    leverNotes: {
      downgrade: downgradeNote,
      caching: caching.reason,
      batch: afterBatchResult.batchReason,
      routing: routing.detail.reason,
      committedCapacity: committedNote,
    },
    actionableRecommendations,
    nonApplicableLevers,
    routingDetail: routing.detail,
    topThreeModels: topOptions.topThreeModels,
  };
}

/**
 * Pure deterministic cost optimization engine.
 * Independent of Express, HTTP controllers, React, and LLMs.
 */
export function analyzeWorkloads(
  workloads: WorkloadLineInput[],
  options: AnalyzeOptions = {},
): OptimizationAnalysisResult {
  const resolvedOpts: Required<AnalyzeOptions> = {
    preferSameProvider: options.preferSameProvider ?? false,
    enableModelDowngrade: options.enableModelDowngrade ?? true,
    enableSmartRouting: options.enableSmartRouting ?? true,
    enableCommittedCapacity: options.enableCommittedCapacity ?? true,
  };

  const results = workloads.map((workload) => analyzeSingleWorkload(workload, resolvedOpts));

  const pricedResults = results.filter((item) => !item.hasUnpricedCurrentModel);
  const hasUnpricedWorkloads = results.some((item) => item.hasUnpricedCurrentModel);

  const rawBaseline = pricedResults.reduce(
    (sum, item) => sum + (item.steps.baselineCost ?? 0),
    0,
  );
  const rawOptimized = pricedResults.reduce(
    (sum, item) => sum + (item.steps.afterCommittedCapacityCost ?? 0),
    0,
  );

  const modelDowngrade = pricedResults.reduce(
    (sum, item) => sum + item.steps.downgradeSavings,
    0,
  );
  const promptCaching = pricedResults.reduce(
    (sum, item) => sum + item.steps.cachingSavings,
    0,
  );
  const batchPricing = pricedResults.reduce(
    (sum, item) => sum + item.steps.batchSavings,
    0,
  );
  const smartRouting = pricedResults.reduce(
    (sum, item) => sum + item.steps.routingSavings,
    0,
  );
  const committedCapacity = pricedResults.reduce(
    (sum, item) => sum + item.steps.committedCapacitySavings,
    0,
  );

  const rawTotalSavings = Math.max(0, rawBaseline - rawOptimized);
  const currentMonthlyCost = pricedResults.length > 0 ? cleanFloat(rawBaseline) : null;
  const optimizedMonthlyCost = pricedResults.length > 0 ? cleanFloat(rawOptimized) : null;
  const monthlySavings = cleanFloat(rawTotalSavings);
  const annualSavings = cleanFloat(rawTotalSavings * 12);
  const percentageReduction = roundDisplayPct(rawTotalSavings, rawBaseline);

  let ctaTier: OptimizationAnalysisResult['ctaTier'] = 'balanced';
  if (monthlySavings > 1000) {
    ctaTier = 'enterprise_high_savings';
  } else if (monthlySavings < 50 || (rawBaseline > 0 && percentageReduction < 5)) {
    ctaTier = 'already_efficient';
  }

  return {
    currency: 'USD',
    pricingVersion: PRICING_CATALOGUE_VERSION,
    verifiedDate: PRICING_VERIFIED_DATE,
    preferSameProvider: resolvedOpts.preferSameProvider,
    enableModelDowngrade: resolvedOpts.enableModelDowngrade,
    enableSmartRouting: resolvedOpts.enableSmartRouting,
    enableCommittedCapacity: resolvedOpts.enableCommittedCapacity,
    hasUnpricedWorkloads,
    committedCapacityDisclaimer: BRANDING.committedCapacityDisclaimer,
    totals: {
      currentMonthlyCost,
      optimizedMonthlyCost,
      monthlySavings,
      annualSavings,
      percentageReduction,
      savingsByLever: {
        modelDowngrade: cleanFloat(modelDowngrade),
        promptCaching: cleanFloat(promptCaching),
        batchPricing: cleanFloat(batchPricing),
        smartRouting: cleanFloat(smartRouting),
        committedCapacity: cleanFloat(committedCapacity),
      },
    },
    workloads: results,
    ctaTier,
  };
}
