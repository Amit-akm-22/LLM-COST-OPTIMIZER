import { z } from 'zod';
import type { QualityRequirement, TaskType } from '../types/optimizer';

export const TASK_TYPE_OPTIONS: Array<{
  value: TaskType;
  label: string;
  hint: string;
}> = [
  {
    value: 'chat',
    label: 'Chat',
    hint: 'Interactive customer support, assistants, and multi-turn Q&A.',
  },
  {
    value: 'classification_extraction',
    label: 'Classification / extraction',
    hint: 'Ticket tagging, JSON extraction, moderation, and routing.',
  },
  {
    value: 'summarization',
    label: 'Summarization',
    hint: 'Meeting notes, document digests, and long-text synthesis.',
  },
  {
    value: 'code_generation',
    label: 'Code generation',
    hint: 'Code writing, refactoring, test generation, and PR review.',
  },
  {
    value: 'rag_qa',
    label: 'RAG / Q&A',
    hint: 'Grounded answers over retrieved knowledge bases and docs.',
  },
  {
    value: 'agentic_multi_step',
    label: 'Agentic / multi-step',
    hint: 'Tool calling, multi-step planning, and autonomous execution.',
  },
];

export const QUALITY_OPTIONS: Array<{
  value: QualityRequirement;
  label: string;
  description: string;
}> = [
  {
    value: 'must_stay_frontier',
    label: 'Must stay frontier',
    description:
      'Keeps recommendations strictly in Frontier-grade models for complex reasoning or safety-critical accuracy.',
  },
  {
    value: 'good_enough',
    label: 'Good enough is fine',
    description:
      'Allows strong mid-tier models with minimal accuracy trade-offs for dramatic cost reductions.',
  },
  {
    value: 'cheapest_that_works',
    label: 'Cheapest that works',
    description:
      'Targets the lowest-cost benchmark-capable model for your task while excluding unsuitable tiny models.',
  },
];

export const workloadLineClientSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1, 'Enter a workload name').max(120),
  provider: z.enum(['OpenAI', 'Anthropic', 'Google', 'Mistral', 'DeepSeek', 'Groq']),
  modelId: z.string().min(1, 'Select a model'),
  requestedModelName: z.string().trim().max(120).optional(),
  requestsPerMonth: z.coerce
    .number()
    .finite('Must be a finite number')
    .int('Whole number required')
    .min(0, 'Cannot be negative')
    .max(1_000_000_000),
  avgInputTokens: z.coerce
    .number()
    .finite('Must be a finite number')
    .int('Whole number required')
    .min(0, 'Cannot be negative')
    .max(2_000_000),
  avgOutputTokens: z.coerce
    .number()
    .finite('Must be a finite number')
    .int('Whole number required')
    .min(0, 'Cannot be negative')
    .max(500_000),
  taskType: z.enum([
    'chat',
    'classification_extraction',
    'summarization',
    'code_generation',
    'rag_qa',
    'agentic_multi_step',
  ]),
  qualityRequirement: z.enum(['must_stay_frontier', 'good_enough', 'cheapest_that_works']),
  repeatedPrefixShare: z.coerce.number().finite().min(0).max(100),
  batchableShare: z.coerce.number().finite().min(0).max(100),
  deepseekTrafficProfile: z.enum(['off_peak', 'peak', 'blended']).optional(),
  isAiEstimated: z.boolean().optional(),
  estimatedFields: z.array(z.string().max(50)).max(15).optional(),
});

export const leadFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  companyName: z.string().trim().max(120).optional(),
  role: z.string().trim().max(100).optional(),
  monthlySpendBand: z
    .enum(['under_500', '500_to_2500', '2500_to_10000', '10000_plus', 'unknown'])
    .optional(),
  notifyPriceDrops: z.boolean().optional(),
  website: z.string().max(0).optional(),
});

export function isSubCentNonZero(value: number | null | undefined): boolean {
  return value !== null && value !== undefined && !Number.isNaN(value) && Math.abs(value) > 1e-12 && Math.abs(value) < 0.01;
}

export function roundsToZeroAtTwoDecimals(value: number | null | undefined): boolean {
  return value !== null && value !== undefined && !Number.isNaN(value) && Math.abs(value) > 1e-12 && Math.abs(value) < 0.005;
}

export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Unavailable';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatUsdDetailed(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Unavailable';
  }
  if (Math.abs(value) < 1e-12) {
    return '$0.00';
  }
  if (Math.abs(value) < 0.000001) {
    return value > 0 ? '< $0.000001' : '> -$0.000001';
  }
  if (Math.abs(value) < 0.01) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(value);
  }
  return formatUsd(value);
}

export function formatTokenRateUsd(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return 'N/A';
  }
  if (value < 0.01) {
    return `$${value.toFixed(4)}`;
  }
  if (value < 1) {
    return `$${value.toFixed(3)}`;
  }
  return `$${value.toFixed(2)}`;
}

export function formatCompactTokens(tokens: number): string {
  if (tokens >= 1_000_000_000) {
    return `${(tokens / 1_000_000_000).toFixed(2)}B`;
  }
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(2)}M`;
  }
  if (tokens >= 1_000) {
    return `${(tokens / 1_000).toFixed(1)}K`;
  }
  return tokens.toLocaleString('en-US');
}

export function formatTaskLabel(taskType: string): string {
  return TASK_TYPE_OPTIONS.find((t) => t.value === taskType)?.label ?? taskType;
}

export function formatQualityLabel(quality: string): string {
  return QUALITY_OPTIONS.find((q) => q.value === quality)?.label ?? quality;
}
