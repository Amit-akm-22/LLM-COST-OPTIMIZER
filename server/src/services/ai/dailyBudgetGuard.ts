import { getEnv } from '../../config/env.js';
import { getPrisma } from '../../prisma/client.js';

export interface DailyBudgetStatus {
  dateKey: string;
  callCount: number;
  estimatedTokens: number;
  estimatedCostUsd: number;
  dailyLimitUsd: number;
  remainingUsd: number;
  limitReached: boolean;
}

export interface BudgetStore {
  getUsage(dateKey: string): Promise<{ callCount: number; estimatedTokens: number; estimatedCostUsd: number }>;
  reserveAndIncrement(params: {
    dateKey: string;
    reserveCostUsd: number;
    estimatedTokens: number;
    dailyLimitUsd: number;
  }): Promise<{ allowed: boolean; status: DailyBudgetStatus }>;
  reconcileActualUsage(params: {
    dateKey: string;
    reservedCostUsd: number;
    actualEstimatedCostUsd: number;
    reservedTokens: number;
    actualTokens: number;
  }): Promise<void>;
}

/**
 * In-memory fallback ledger used when DATABASE_URL is not configured locally or in unit tests.
 */
class MemoryBudgetStore implements BudgetStore {
  private map = new Map<string, { callCount: number; estimatedTokens: number; estimatedCostUsd: number }>();

  async getUsage(dateKey: string) {
    return this.map.get(dateKey) ?? { callCount: 0, estimatedTokens: 0, estimatedCostUsd: 0 };
  }

  async reserveAndIncrement(params: {
    dateKey: string;
    reserveCostUsd: number;
    estimatedTokens: number;
    dailyLimitUsd: number;
  }) {
    const current = await this.getUsage(params.dateKey);
    if (current.estimatedCostUsd + params.reserveCostUsd > params.dailyLimitUsd) {
      return {
        allowed: false,
        status: buildStatus(params.dateKey, current, params.dailyLimitUsd),
      };
    }
    const next = {
      callCount: current.callCount + 1,
      estimatedTokens: current.estimatedTokens + params.estimatedTokens,
      estimatedCostUsd: Number((current.estimatedCostUsd + params.reserveCostUsd).toFixed(6)),
    };
    this.map.set(params.dateKey, next);
    return {
      allowed: true,
      status: buildStatus(params.dateKey, next, params.dailyLimitUsd),
    };
  }

  async reconcileActualUsage(params: {
    dateKey: string;
    reservedCostUsd: number;
    actualEstimatedCostUsd: number;
    reservedTokens: number;
    actualTokens: number;
  }) {
    const current = await this.getUsage(params.dateKey);
    const deltaCost = params.actualEstimatedCostUsd - params.reservedCostUsd;
    const deltaTokens = params.actualTokens - params.reservedTokens;
    this.map.set(params.dateKey, {
      callCount: current.callCount,
      estimatedTokens: Math.max(0, current.estimatedTokens + deltaTokens),
      estimatedCostUsd: Math.max(0, Number((current.estimatedCostUsd + deltaCost).toFixed(6))),
    });
  }
}

class PrismaBudgetStore implements BudgetStore {
  async getUsage(dateKey: string) {
    const prisma = getPrisma();
    if (!prisma) {
      return { callCount: 0, estimatedTokens: 0, estimatedCostUsd: 0 };
    }
    const row = await prisma.dailyAiUsage.findUnique({ where: { dateKey } });
    return row
      ? {
          callCount: row.callCount,
          estimatedTokens: row.estimatedTokens,
          estimatedCostUsd: row.estimatedCostUsd,
        }
      : { callCount: 0, estimatedTokens: 0, estimatedCostUsd: 0 };
  }

  async reserveAndIncrement(params: {
    dateKey: string;
    reserveCostUsd: number;
    estimatedTokens: number;
    dailyLimitUsd: number;
  }) {
    const prisma = getPrisma();
    if (!prisma) {
      throw new Error('Prisma unavailable');
    }
    return prisma.$transaction(async (tx) => {
      const existing = await tx.dailyAiUsage.upsert({
        where: { dateKey: params.dateKey },
        create: {
          dateKey: params.dateKey,
          callCount: 0,
          estimatedTokens: 0,
          estimatedCostUsd: 0,
        },
        update: {},
      });

      if (existing.estimatedCostUsd + params.reserveCostUsd > params.dailyLimitUsd) {
        return {
          allowed: false,
          status: buildStatus(params.dateKey, existing, params.dailyLimitUsd),
        };
      }

      const updated = await tx.dailyAiUsage.update({
        where: { dateKey: params.dateKey },
        data: {
          callCount: { increment: 1 },
          estimatedTokens: { increment: params.estimatedTokens },
          estimatedCostUsd: { increment: params.reserveCostUsd },
        },
      });

      return {
        allowed: true,
        status: buildStatus(params.dateKey, updated, params.dailyLimitUsd),
      };
    });
  }

  async reconcileActualUsage(params: {
    dateKey: string;
    reservedCostUsd: number;
    actualEstimatedCostUsd: number;
    reservedTokens: number;
    actualTokens: number;
  }) {
    const prisma = getPrisma();
    if (!prisma) {
      return;
    }
    const deltaCost = params.actualEstimatedCostUsd - params.reservedCostUsd;
    const deltaTokens = params.actualTokens - params.reservedTokens;
    await prisma.dailyAiUsage.update({
      where: { dateKey: params.dateKey },
      data: {
        estimatedTokens: { increment: deltaTokens },
        estimatedCostUsd: { increment: deltaCost },
      },
    });
  }
}

function buildStatus(
  dateKey: string,
  usage: { callCount: number; estimatedTokens: number; estimatedCostUsd: number },
  dailyLimitUsd: number,
): DailyBudgetStatus {
  const remainingUsd = Math.max(0, Number((dailyLimitUsd - usage.estimatedCostUsd).toFixed(4)));
  return {
    dateKey,
    callCount: usage.callCount,
    estimatedTokens: usage.estimatedTokens,
    estimatedCostUsd: Number(usage.estimatedCostUsd.toFixed(4)),
    dailyLimitUsd,
    remainingUsd,
    limitReached: usage.estimatedCostUsd >= dailyLimitUsd || remainingUsd <= 0,
  };
}

export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Conservative cost estimate per Groq intake call:
 * Uses max expected token ceiling and a 2x safety factor so real usage
 * cannot silently exceed the $5.00/day hard cap even if billing varies.
 */
export function estimateConservativeCallCostUsd(inputTokens: number, outputTokens: number): number {
  const conservativeInputRatePerM = 0.8; // Conservative upper bound across Groq open-weight models
  const conservativeOutputRatePerM = 4.0;
  const raw =
    (inputTokens / 1_000_000) * conservativeInputRatePerM +
    (outputTokens / 1_000_000) * conservativeOutputRatePerM;
  // Minimum floor of $0.005 per call to prevent infinite tiny-call loops
  return Math.max(0.005, Number((raw * 2).toFixed(6)));
}

const memoryFallbackStore = new MemoryBudgetStore();

export function createMemoryBudgetStore(): BudgetStore {
  return new MemoryBudgetStore();
}

export function getActiveBudgetStore(customStore?: BudgetStore): BudgetStore {
  if (customStore) {
    return customStore;
  }
  return getPrisma() ? new PrismaBudgetStore() : memoryFallbackStore;
}

export async function getDailyBudgetStatus(customStore?: BudgetStore): Promise<DailyBudgetStatus> {
  const store = getActiveBudgetStore(customStore);
  const dateKey = getUtcDateKey();
  const limit = Math.min(5.0, getEnv().AI_DAILY_BUDGET_USD);
  const usage = await store.getUsage(dateKey);
  return buildStatus(dateKey, usage, limit);
}
