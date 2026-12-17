import { z } from 'zod';
import { findModelById } from '../data/modelCatalogue.js';
import {
  PROVIDERS,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
} from '../types/domain.js';

export const providerSchema = z.enum(PROVIDERS);
export const taskTypeSchema = z.enum(TASK_TYPES);
export const qualityRequirementSchema = z.enum(QUALITY_REQUIREMENTS);

export const workloadLineSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    label: z.string().trim().min(1, 'Workload name is required').max(120),
    provider: providerSchema,
    modelId: z.string().trim().min(1, 'Please select a verified model from the catalogue').max(100),
    requestedModelName: z.string().trim().max(120).optional(),
    requestsPerMonth: z
      .number()
      .finite('Requests per month must be a finite number')
      .int('Requests per month must be a whole number')
      .min(0, 'Requests per month cannot be negative')
      .max(1_000_000_000, 'Requests per month exceeds supported ceiling'),
    avgInputTokens: z
      .number()
      .finite('Average input tokens must be a finite number')
      .int('Average input tokens must be a whole number')
      .min(0, 'Average input tokens cannot be negative')
      .max(2_000_000, 'Average input tokens exceeds 2,000,000 ceiling'),
    avgOutputTokens: z
      .number()
      .finite('Average output tokens must be a finite number')
      .int('Average output tokens must be a whole number')
      .min(0, 'Average output tokens cannot be negative')
      .max(500_000, 'Average output tokens exceeds 500,000 ceiling'),
    taskType: taskTypeSchema,
    qualityRequirement: qualityRequirementSchema,
    repeatedPrefixShare: z
      .number()
      .finite('Repeated prefix share must be a finite number')
      .min(0, 'Repeated prefix share must be between 0% and 100%')
      .max(100, 'Repeated prefix share must be between 0% and 100%'),
    batchableShare: z
      .number()
      .finite('Batchable share must be a finite number')
      .min(0, 'Batchable share must be between 0% and 100%')
      .max(100, 'Batchable share must be between 0% and 100%'),
    deepseekTrafficProfile: z.enum(['off_peak', 'peak', 'blended']).optional(),
    isAiEstimated: z.boolean().optional(),
    estimatedFields: z.array(z.string().max(50)).max(15).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const model = findModelById(data.modelId);
    if (!model) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['modelId'],
        message: `Unknown model ID "${data.modelId}". Please select a verified model from the catalogue instead of substituting automatically.`,
      });
      return;
    }
    if (model.provider !== data.provider) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['modelId'],
        message: `Model "${data.modelId}" belongs to ${model.provider}, not ${data.provider}.`,
      });
    }
  });

export const analyzeRequestSchema = z
  .object({
    workloads: z
      .array(workloadLineSchema)
      .min(1, 'Add at least one workload line before running analysis.')
      .max(25, 'Maximum 25 workload lines per analysis.'),
    preferSameProvider: z.boolean().optional().default(false),
    enableModelDowngrade: z.boolean().optional().default(true),
    enableSmartRouting: z.boolean().optional().default(true),
    enableCommittedCapacity: z.boolean().optional().default(true),
  })
  .strict();

export const intakeParseRequestSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(10, 'Please describe your workload in at least 10 characters.')
      .max(2500, 'Description cannot exceed 2,500 characters.'),
  })
  .strict();

/**
 * Strict schema validating structured JSON returned by Groq AI intake.
 * Rejects unexpected properties, negative numbers, or invented fields.
 */
export const groqExtractedWorkloadSchema = z
  .object({
    label: z.string().trim().min(1).max(120),
    provider: z.union([providerSchema, z.literal('unknown')]),
    modelId: z.string().trim().min(1).max(100),
    requestedModelName: z.string().trim().max(120).optional(),
    requestsPerMonth: z.number().int().min(0).max(1_000_000_000).nullable(),
    avgInputTokens: z.number().int().min(0).max(2_000_000).nullable(),
    avgOutputTokens: z.number().int().min(0).max(500_000).nullable(),
    taskType: taskTypeSchema,
    qualityRequirement: qualityRequirementSchema,
    repeatedPrefixShare: z.number().finite().min(0).max(100).nullable(),
    batchableShare: z.number().finite().min(0).max(100).nullable(),
    estimatedFields: z.array(z.string().max(60)).max(12),
    uncertaintyNote: z.string().max(300).nullable(),
  })
  .strict();

export const groqExtractionResponseSchema = z
  .object({
    workloads: z.array(groqExtractedWorkloadSchema).min(1).max(10),
    clarificationNeeded: z.array(z.string().max(240)).max(6),
  })
  .strict();

export const createReportSchema = z
  .object({
    workloads: z.array(workloadLineSchema).min(1).max(25),
    preferSameProvider: z.boolean().optional().default(false),
    enableModelDowngrade: z.boolean().optional().default(true),
    enableSmartRouting: z.boolean().optional().default(true),
    enableCommittedCapacity: z.boolean().optional().default(true),
  })
  .strict();

export const createLeadSchema = z
  .object({
    email: z.string().trim().email('Please enter a valid work or personal email address.').max(254),
    companyName: z.string().trim().max(120).optional().or(z.literal('')),
    role: z.string().trim().max(100).optional().or(z.literal('')),
    monthlySpendBand: z
      .enum(['under_500', '500_to_2500', '2500_to_10000', '10000_plus', 'unknown'])
      .optional(),
    reportPublicId: z.string().trim().min(8).max(64).optional(),
    notifyPriceDrops: z.boolean().optional().default(false),
    website: z.string().max(0, 'Invalid submission').optional(),
  })
  .strict();
