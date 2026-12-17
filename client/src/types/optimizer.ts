export type ProviderName = 'OpenAI' | 'Anthropic' | 'Google' | 'Mistral' | 'DeepSeek' | 'Groq';

export type TaskType =
  | 'chat'
  | 'classification_extraction'
  | 'summarization'
  | 'code_generation'
  | 'rag_qa'
  | 'agentic_multi_step';

export type QualityRequirement = 'must_stay_frontier' | 'good_enough' | 'cheapest_that_works';
export type PricingStatus = 'active' | 'preview' | 'enterprise_contact_sales' | 'deprecated';
export type DeepSeekTrafficProfile = 'off_peak' | 'peak' | 'blended';

export interface ModelCatalogueItem {
  provider: ProviderName;
  modelId: string;
  officialApiAliases?: string[];
  displayName: string;
  category: 'flagship' | 'mid-tier' | 'smallest';
  pricingStatus: PricingStatus;
  currency: 'USD';
  pricingUnit: 'per_1m_tokens';
  contextWindow: number;
  inputPricePerMillion: number | null;
  outputPricePerMillion: number | null;
  cachedInputPricePerMillion: number | null;
  batchInputPricePerMillion: number | null;
  batchOutputPricePerMillion: number | null;
  peakInputPricePerMillion: number | null;
  peakOutputPricePerMillion: number | null;
  supportsCaching: boolean;
  minCacheTokens: number | null;
  supportsBatch: boolean;
  pricingNotes: string;
  sourceUrl: string;
  checkedDate: string;
}

export interface CatalogueMetadata {
  version: string;
  verifiedDate: string;
  totalEntries: number;
  pricedEntriesCount: number;
  knownGaps: string[];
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

export interface ParsedWorkloadDraft extends WorkloadLineInput {
  explicitFields?: string[];
  unknownFields: string[];
  isUnknownModel: boolean;
  uncertaintyNote: string | null;
}

export interface DailyBudgetStatus {
  dateKey: string;
  callCount: number;
  estimatedTokens: number;
  estimatedCostUsd: number;
  dailyLimitUsd: number;
  remainingUsd: number;
  limitReached: boolean;
}

export interface IntakeParseResponse {
  workloads: ParsedWorkloadDraft[];
  clarificationNeeded: string[];
  modelUsed: string;
  budgetStatus: DailyBudgetStatus;
}

export interface ModelComparisonOption {
  provider: ProviderName;
  modelId: string;
  displayName: string;
  category: 'flagship' | 'mid-tier' | 'smallest';
  pricingStatus: PricingStatus;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  estimatedMonthlyCost: number;
  costDeltaFromCurrent: number | null;
  qualityTierLabel: string;
  capabilityScore: number;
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
  routingDetail: {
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
  };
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

export interface PublicReportDto extends OptimizationAnalysisResult {
  publicId: string;
  createdAt: string;
}

export interface LeadCaptureResponse {
  leadId: string;
  duplicateSkipped: boolean;
  reportUrl: string | null;
  emailSent: boolean;
  emailError: string | null;
}
