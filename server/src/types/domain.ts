export const PROVIDERS = [
  'OpenAI',
  'Anthropic',
  'Google',
  'Mistral',
  'DeepSeek',
  'Groq',
] as const;

export type ProviderName = (typeof PROVIDERS)[number];

export const MODEL_CATEGORIES = ['flagship', 'mid-tier', 'smallest'] as const;
export type ModelCategory = (typeof MODEL_CATEGORIES)[number];

export type PricingStatus = 'active' | 'preview' | 'enterprise_contact_sales' | 'deprecated';

export const TASK_TYPES = [
  'chat',
  'classification_extraction',
  'summarization',
  'code_generation',
  'rag_qa',
  'agentic_multi_step',
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_REQUIREMENTS = [
  'must_stay_frontier',
  'good_enough',
  'cheapest_that_works',
] as const;
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

export type DeepSeekTrafficProfile = 'off_peak' | 'peak' | 'blended';

export interface ModelPricingEntry {
  provider: ProviderName;
  modelId: string;
  officialApiAliases?: string[];
  displayName: string;
  category: ModelCategory;
  pricingStatus: PricingStatus;
  currency: 'USD';
  pricingUnit: 'per_1m_tokens';
  contextWindow: number;
  inputPricePerMillion: number | null;
  outputPricePerMillion: number | null;
  cachedInputPricePerMillion: number | null;
  cacheWrite5mPricePerMillion: number | null;
  cacheWrite1hPricePerMillion: number | null;
  cacheStoragePricePer1MPerHour: number | null;
  batchInputPricePerMillion: number | null;
  batchOutputPricePerMillion: number | null;
  batchCachedInputPricePerMillion: number | null;
  peakInputPricePerMillion: number | null;
  peakOutputPricePerMillion: number | null;
  peakCachedInputPricePerMillion: number | null;
  longContextThresholdTokens: number | null;
  longContextInputMultiplier: number | null;
  longContextOutputMultiplier: number | null;
  supportsCaching: boolean;
  minCacheTokens: number | null;
  cacheLifetimeNote: string | null;
  supportsBatch: boolean;
  allowsBatchWithCaching: boolean;
  pricingNotes: string;
  sourceUrl: string;
  docsUrl: string;
  checkedDate: string;
}

/**
 * Capability score per task type:
 * 0 = Not recommended / insufficient quality for this task
 * 1 = Economical capable ("Cheapest that works")
 * 2 = Strong mid-tier ("Good enough is fine")
 * 3 = Frontier grade ("Must stay frontier")
 */
export type CapabilityScore = 0 | 1 | 2 | 3;

export interface ModelBenchmarkProfile {
  modelId: string;
  taskScores: Record<TaskType, CapabilityScore>;
  advantages: string[];
  tradeOffs: string;
  evidenceSummary: string;
  evidenceUrl: string;
}

export interface WorkloadLineInput {
  id: string;
  label: string;
  provider: ProviderName;
  modelId: string;
  requestedModelName?: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchableShare: number;
  deepseekTrafficProfile?: DeepSeekTrafficProfile;
  isAiEstimated?: boolean;
  estimatedFields?: string[];
}

export interface ModelComparisonOption {
  provider: ProviderName;
  modelId: string;
  displayName: string;
  category: ModelCategory;
  pricingStatus: PricingStatus;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  estimatedMonthlyCost: number;
  costDeltaFromCurrent: number | null;
  qualityTierLabel: string;
  capabilityScore: CapabilityScore;
  advantages: string[];
  tradeOff: string;
  recommendationReason: string;
}

export interface OptimizationStageDetail {
  stageName: string;
  previousCost: number | null;
  appliedOptimization: string;
  eligiblePortion: string;
  savings: number;
  newCost: number | null;
  note: string;
}

export interface OptimizationStepBreakdown {
  baselineCost: number | null;
  afterDowngradeCost: number | null;
  afterCachingCost: number | null;
  afterBatchCost: number | null;
  afterRoutingCost: number | null;
  afterCommittedCapacityCost: number | null;
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  committedCapacitySavings: number;
  totalSavings: number;
  stageDetails: OptimizationStageDetail[];
}

export interface RoutingSimulationDetail {
  applied: boolean;
  primaryModelId: string;
  primaryModelName: string;
  primarySharePercent: number;
  primarySliceCost: number | null;
  routedModelId: string | null;
  routedModelName: string | null;
  routedProvider: ProviderName | null;
  routedTrafficSharePercent: number;
  routedSliceCost: number | null;
  reason: string;
}

export interface WorkloadOptimizationResult {
  workloadId: string;
  label: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  qualityRequirementInferred: boolean;
  requestedModelName: string | null;
  currentProvider: ProviderName;
  currentModelId: string;
  currentModelName: string;
  currentPricingStatus: PricingStatus;
  hasUnpricedCurrentModel: boolean;
  unpricedReason: string | null;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  recommendedProvider: ProviderName | null;
  recommendedModelId: string | null;
  recommendedModelName: string | null;
  recommendationReason: string;
  qualityTradeOff: string;
  steps: OptimizationStepBreakdown;
  leverNotes: {
    downgrade: string;
    caching: string;
    batch: string;
    routing: string;
    committedCapacity: string;
  };
  actionableRecommendations: string[];
  nonApplicableLevers: Array<{ lever: string; reason: string }>;
  routingDetail: RoutingSimulationDetail;
  topThreeModels: ModelComparisonOption[];
}

export interface OptimizationAnalysisResult {
  currency: 'USD';
  pricingVersion: string;
  verifiedDate: string;
  preferSameProvider: boolean;
  enableModelDowngrade: boolean;
  enableSmartRouting: boolean;
  enableCommittedCapacity: boolean;
  hasUnpricedWorkloads: boolean;
  committedCapacityDisclaimer: string;
  totals: {
    currentMonthlyCost: number | null;
    optimizedMonthlyCost: number | null;
    monthlySavings: number;
    annualSavings: number;
    percentageReduction: number;
    savingsByLever: {
      modelDowngrade: number;
      promptCaching: number;
      batchPricing: number;
      smartRouting: number;
      committedCapacity: number;
    };
  };
  workloads: WorkloadOptimizationResult[];
  ctaTier: 'enterprise_high_savings' | 'already_efficient' | 'balanced';
}
