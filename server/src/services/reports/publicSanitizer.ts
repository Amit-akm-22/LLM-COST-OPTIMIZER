import type { OptimizationAnalysisResult } from '../../types/domain.js';

export interface PublicReportDto {
  publicId: string;
  createdAt: string;
  currency: 'USD';
  pricingVersion: string;
  verifiedDate: string;
  preferSameProvider: boolean;
  enableModelDowngrade: boolean;
  enableSmartRouting: boolean;
  enableCommittedCapacity: boolean;
  hasUnpricedWorkloads: boolean;
  committedCapacityDisclaimer: string;
  ctaTier: OptimizationAnalysisResult['ctaTier'];
  totals: OptimizationAnalysisResult['totals'];
  workloads: Array<
    OptimizationAnalysisResult['workloads'][number] & {
      repeatedPrefixShare: number;
      batchableShare: number;
    }
  >;
}

/**
 * Explicit allowlist sanitizer for public reports.
 * Never returns email, companyName, role, ipHash, or internal lead fields.
 */
export function sanitizePublicReport(raw: {
  publicId: string;
  createdAt: Date | string;
  analysis: OptimizationAnalysisResult;
  lineInputs: Array<{
    id: string;
    requestsPerMonth: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    taskType: string;
    qualityRequirement: string;
    repeatedPrefixShare: number;
    batchableShare: number;
  }>;
}): PublicReportDto {
  const inputById = new Map(raw.lineInputs.map((l) => [l.id, l]));

  return {
    publicId: raw.publicId,
    createdAt:
      raw.createdAt instanceof Date ? raw.createdAt.toISOString() : String(raw.createdAt),
    currency: raw.analysis.currency,
    pricingVersion: raw.analysis.pricingVersion,
    verifiedDate: raw.analysis.verifiedDate,
    preferSameProvider: raw.analysis.preferSameProvider,
    enableModelDowngrade: raw.analysis.enableModelDowngrade,
    enableSmartRouting: raw.analysis.enableSmartRouting,
    enableCommittedCapacity: raw.analysis.enableCommittedCapacity,
    hasUnpricedWorkloads: raw.analysis.hasUnpricedWorkloads,
    committedCapacityDisclaimer: raw.analysis.committedCapacityDisclaimer,
    ctaTier: raw.analysis.ctaTier,
    totals: raw.analysis.totals,
    workloads: raw.analysis.workloads.map((w) => {
      const input = inputById.get(w.workloadId);
      return {
        ...w,
        requestsPerMonth: input?.requestsPerMonth ?? w.requestsPerMonth,
        avgInputTokens: input?.avgInputTokens ?? w.avgInputTokens,
        avgOutputTokens: input?.avgOutputTokens ?? w.avgOutputTokens,
        repeatedPrefixShare: input?.repeatedPrefixShare ?? 0,
        batchableShare: input?.batchableShare ?? 0,
      };
    }),
  };
}
