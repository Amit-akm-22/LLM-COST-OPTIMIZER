import type { Prisma } from '@prisma/client';
import { getEnv } from '../../config/env.js';
import { MODEL_CATALOGUE, PRICING_CATALOGUE_VERSION } from '../../data/modelCatalogue.js';
import { getPrisma } from '../../prisma/client.js';
import type { OptimizationAnalysisResult, WorkloadLineInput } from '../../types/domain.js';
import { generatePublicReportId, hashIpAddress } from '../../utils/publicId.js';
import { sendReportEmail } from '../email/resendService.js';
import { analyzeWorkloads } from '../optimizer/costEngine.js';
import { sanitizePublicReport, type PublicReportDto } from './publicSanitizer.js';

interface StoredMemoryReport {
  id: string;
  publicId: string;
  createdAt: Date;
  analysis: OptimizationAnalysisResult;
  lineInputs: WorkloadLineInput[];
}

interface StoredMemoryLead {
  id: string;
  reportId: string | null;
  email: string;
  companyName: string | null;
  role: string | null;
  monthlySpendBand: string | null;
  notifyPriceDrops: boolean;
  emailSent: boolean;
  emailError: string | null;
  createdAt: Date;
}

export interface ReportRepository {
  saveReport(params: {
    workloads: WorkloadLineInput[];
    preferSameProvider: boolean;
    analysis: OptimizationAnalysisResult;
  }): Promise<PublicReportDto>;
  getReportByPublicId(publicId: string): Promise<PublicReportDto | null>;
  saveLead(params: {
    email: string;
    companyName?: string;
    role?: string;
    monthlySpendBand?: string;
    reportPublicId?: string;
    notifyPriceDrops: boolean;
    ipHash: string | null;
  }): Promise<{
    leadId: string;
    duplicateSkipped: boolean;
    reportUrl: string | null;
    emailSent: boolean;
    emailError: string | null;
  }>;
}

export class MemoryReportRepository implements ReportRepository {
  private reports = new Map<string, StoredMemoryReport>();
  private leads: StoredMemoryLead[] = [];

  async saveReport(params: {
    workloads: WorkloadLineInput[];
    preferSameProvider: boolean;
    analysis: OptimizationAnalysisResult;
  }): Promise<PublicReportDto> {
    const publicId = generatePublicReportId();
    const record: StoredMemoryReport = {
      id: `mem-rep-${this.reports.size + 1}`,
      publicId,
      createdAt: new Date(),
      analysis: params.analysis,
      lineInputs: params.workloads,
    };
    this.reports.set(publicId, record);
    return sanitizePublicReport(record);
  }

  async getReportByPublicId(publicId: string): Promise<PublicReportDto | null> {
    const record = this.reports.get(publicId);
    return record ? sanitizePublicReport(record) : null;
  }

  async saveLead(params: {
    email: string;
    companyName?: string;
    role?: string;
    monthlySpendBand?: string;
    reportPublicId?: string;
    notifyPriceDrops: boolean;
    ipHash: string | null;
  }) {
    const normalizedEmail = params.email.toLowerCase();
    const linkedReport = params.reportPublicId
      ? this.reports.get(params.reportPublicId)
      : undefined;
    const reportId = linkedReport?.id ?? null;

    const existing = this.leads.find(
      (l) => l.email === normalizedEmail && l.reportId === reportId,
    );
    const appBase = getEnv().PUBLIC_APP_URL.replace(/\/$/, '');
    const reportUrl = linkedReport ? `${appBase}/report/${linkedReport.publicId}` : null;

    if (existing) {
      return {
        leadId: existing.id,
        duplicateSkipped: true,
        reportUrl,
        emailSent: existing.emailSent,
        emailError: existing.emailError,
      };
    }

    const emailResult = reportUrl
      ? await sendReportEmail({
          toEmail: normalizedEmail,
          reportUrl,
          monthlySavings: linkedReport!.analysis.totals.monthlySavings,
          percentageReduction: linkedReport!.analysis.totals.percentageReduction,
        })
      : { sent: false, error: null };

    const lead: StoredMemoryLead = {
      id: `mem-lead-${this.leads.length + 1}`,
      reportId,
      email: normalizedEmail,
      companyName: params.companyName || null,
      role: params.role || null,
      monthlySpendBand: params.monthlySpendBand || null,
      notifyPriceDrops: params.notifyPriceDrops,
      emailSent: emailResult.sent,
      emailError: emailResult.error,
      createdAt: new Date(),
    };
    this.leads.push(lead);

    return {
      leadId: lead.id,
      duplicateSkipped: false,
      reportUrl,
      emailSent: lead.emailSent,
      emailError: lead.emailError,
    };
  }
}

class PrismaReportRepository implements ReportRepository {
  async saveReport(params: {
    workloads: WorkloadLineInput[];
    preferSameProvider: boolean;
    analysis: OptimizationAnalysisResult;
  }): Promise<PublicReportDto> {
    const prisma = getPrisma();
    if (!prisma) {
      throw new Error('Database not configured');
    }

    const snapshot = await prisma.pricingSnapshot.upsert({
      where: { versionTag: PRICING_CATALOGUE_VERSION },
      create: {
        versionTag: PRICING_CATALOGUE_VERSION,
        catalogueJson: MODEL_CATALOGUE as unknown as Prisma.InputJsonValue,
      },
      update: {},
    });

    const publicId = generatePublicReportId();

    const created = await prisma.workloadReport.create({
      data: {
        publicId,
        pricingSnapshotId: snapshot.id,
        preferSameProvider: params.preferSameProvider,
        currency: params.analysis.currency,
        currentMonthlyCost: params.analysis.totals.currentMonthlyCost,
        optimizedMonthlyCost: params.analysis.totals.optimizedMonthlyCost,
        monthlySavings: params.analysis.totals.monthlySavings,
        annualSavings: params.analysis.totals.annualSavings,
        percentageReduction: params.analysis.totals.percentageReduction,
        hasUnpricedWorkloads: params.analysis.hasUnpricedWorkloads,
        breakdownJson: params.analysis as unknown as Prisma.InputJsonValue,
        lines: {
          create: params.workloads.map((line) => {
            const lineAnalysis = params.analysis.workloads.find(
              (w) => w.workloadId === line.id,
            );
            return {
              label: line.label,
              provider: line.provider,
              modelId: line.modelId,
              requestsPerMonth: line.requestsPerMonth,
              avgInputTokens: line.avgInputTokens,
              avgOutputTokens: line.avgOutputTokens,
              taskType: line.taskType,
              qualityRequirement: line.qualityRequirement,
              repeatedPrefixShare: line.repeatedPrefixShare,
              batchableShare: line.batchableShare,
              isAiEstimated: Boolean(line.isAiEstimated),
              resultJson: (lineAnalysis ?? {}) as unknown as Prisma.InputJsonValue,
            };
          }),
        },
      },
      include: { lines: true },
    });

    return sanitizePublicReport({
      publicId: created.publicId,
      createdAt: created.createdAt,
      analysis: params.analysis,
      lineInputs: params.workloads,
    });
  }

  async getReportByPublicId(publicId: string): Promise<PublicReportDto | null> {
    const prisma = getPrisma();
    if (!prisma) {
      throw new Error('Database not configured');
    }

    const found = await prisma.workloadReport.findUnique({
      where: { publicId },
      include: { lines: true },
    });

    if (!found) {
      return null;
    }

    const analysis = found.breakdownJson as unknown as OptimizationAnalysisResult;
    return sanitizePublicReport({
      publicId: found.publicId,
      createdAt: found.createdAt,
      analysis,
      lineInputs: found.lines.map((line, index) => ({
        id: analysis.workloads[index]?.workloadId ?? line.id,
        requestsPerMonth: line.requestsPerMonth,
        avgInputTokens: line.avgInputTokens,
        avgOutputTokens: line.avgOutputTokens,
        taskType: line.taskType,
        qualityRequirement: line.qualityRequirement,
        repeatedPrefixShare: line.repeatedPrefixShare,
        batchableShare: line.batchableShare,
      })),
    });
  }

  async saveLead(params: {
    email: string;
    companyName?: string;
    role?: string;
    monthlySpendBand?: string;
    reportPublicId?: string;
    notifyPriceDrops: boolean;
    ipHash: string | null;
  }) {
    const prisma = getPrisma();
    if (!prisma) {
      throw new Error('Database not configured');
    }

    const normalizedEmail = params.email.toLowerCase();
    const linkedReport = params.reportPublicId
      ? await prisma.workloadReport.findUnique({
          where: { publicId: params.reportPublicId },
        })
      : null;

    const appBase = getEnv().PUBLIC_APP_URL.replace(/\/$/, '');
    const reportUrl = linkedReport ? `${appBase}/report/${linkedReport.publicId}` : null;

    const existing = await prisma.lead.findFirst({
      where: {
        email: normalizedEmail,
        reportId: linkedReport ? linkedReport.id : null,
      },
    });

    if (existing) {
      return {
        leadId: existing.id,
        duplicateSkipped: true,
        reportUrl,
        emailSent: existing.emailSent,
        emailError: existing.emailError,
      };
    }

    let emailSent = false;
    let emailError: string | null = null;
    if (reportUrl && linkedReport) {
      const emailRes = await sendReportEmail({
        toEmail: normalizedEmail,
        reportUrl,
        monthlySavings: linkedReport.monthlySavings ?? 0,
        percentageReduction: linkedReport.percentageReduction ?? 0,
      });
      emailSent = emailRes.sent;
      emailError = emailRes.error;
    }

    const created = await prisma.lead.create({
      data: {
        reportId: linkedReport?.id ?? null,
        email: normalizedEmail,
        companyName: params.companyName || null,
        role: params.role || null,
        monthlySpendBand: params.monthlySpendBand || null,
        notifyPriceDrops: params.notifyPriceDrops,
        emailSent,
        emailError,
        ipHash: params.ipHash,
      },
    });

    return {
      leadId: created.id,
      duplicateSkipped: false,
      reportUrl,
      emailSent: created.emailSent,
      emailError: created.emailError,
    };
  }
}

const memoryFallbackRepo = new MemoryReportRepository();

export function getActiveReportRepository(customRepo?: ReportRepository): ReportRepository {
  if (customRepo) {
    return customRepo;
  }
  if (getPrisma()) {
    return new PrismaReportRepository();
  }
  if (getEnv().NODE_ENV === 'production') {
    throw new Error('DATABASE_URL must be configured in production to store reports and leads.');
  }
  return memoryFallbackRepo;
}

export async function createAndSaveReport(
  params: {
    workloads: WorkloadLineInput[];
    preferSameProvider: boolean;
    enableModelDowngrade?: boolean;
    enableSmartRouting?: boolean;
    enableCommittedCapacity?: boolean;
  },
  repo?: ReportRepository,
): Promise<PublicReportDto> {
  const analysis = analyzeWorkloads(params.workloads, {
    preferSameProvider: params.preferSameProvider,
    enableModelDowngrade: params.enableModelDowngrade,
    enableSmartRouting: params.enableSmartRouting,
    enableCommittedCapacity: params.enableCommittedCapacity,
  });
  return getActiveReportRepository(repo).saveReport({
    workloads: params.workloads,
    preferSameProvider: params.preferSameProvider,
    analysis,
  });
}

export async function findPublicReport(
  publicId: string,
  repo?: ReportRepository,
): Promise<PublicReportDto | null> {
  return getActiveReportRepository(repo).getReportByPublicId(publicId);
}

export async function submitLeadCapture(
  params: {
    email: string;
    companyName?: string;
    role?: string;
    monthlySpendBand?: string;
    reportPublicId?: string;
    notifyPriceDrops: boolean;
    ip?: string;
  },
  repo?: ReportRepository,
) {
  return getActiveReportRepository(repo).saveLead({
    email: params.email,
    companyName: params.companyName,
    role: params.role,
    monthlySpendBand: params.monthlySpendBand,
    reportPublicId: params.reportPublicId,
    notifyPriceDrops: params.notifyPriceDrops,
    ipHash: hashIpAddress(params.ip),
  });
}
