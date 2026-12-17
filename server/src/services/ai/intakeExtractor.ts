import Groq from 'groq-sdk';
import { getEnv } from '../../config/env.js';
import { findModelById } from '../../data/modelCatalogue.js';
import type { ProviderName, WorkloadLineInput } from '../../types/domain.js';
import { groqExtractionResponseSchema } from '../../validators/schemas.js';
import {
  type BudgetStore,
  type DailyBudgetStatus,
  estimateConservativeCallCostUsd,
  getActiveBudgetStore,
  getUtcDateKey,
} from './dailyBudgetGuard.js';

export const INTAKE_SYSTEM_PROMPT = `You are a structured LLM workload parser for TokenPilot, a deterministic LLM API cost optimizer.
Your ONLY job is to extract structured workload line items from a user's plain-English engineering description.

STRICT RULES:
1. NEVER calculate costs, monthly spend, or savings.
2. NEVER invent token prices or discounts.
3. PRESERVE EXACT REQUESTED MODELS: Put the exact model string the user wrote in "requestedModelName" (e.g. "GPT-4.1"). Map "modelId" ONLY if the model is an exact match or official alias in the ALLOWED CATALOGUE below.
4. NEVER SILENTLY SUBSTITUTE MODELS: If the user specifies a model NOT in the allowed catalogue (or gives no model at all), return "modelId": "unknown", keep "requestedModelName" as what they typed (or "unspecified"), and add a note in "clarificationNeeded" asking the user to pick a verified model. NEVER replace GPT-4.1 or any named model with GPT-5.4!
5. EXACT VOLUMES: Extract the user's exact stated numbers for requestsPerMonth, avgInputTokens, and avgOutputTokens. NEVER change 10,000 into 40,000 or 1,500 into 2,500. Return null if a volume is truly unstated.
6. EXACT PERCENTAGES (0 TO 100 SCALE — NEVER DIVIDE BY 100 AND NEVER OVERWRITE WITH 0):
   - "repeatedPrefixShare": Percentage (0–100, e.g., 40 for "40%") of input tokens that are a repeated static prefix, including "repeated input prefix", "repeated system instructions", "fixed system prompt", "shared context/prefix", or "boilerplate instructions".
   - "batchableShare": Percentage (0–100, e.g., 30 for "30%") of requests that can run asynchronously, overnight, offline, or "can wait up to 24 hours" / tolerate 24h turnaround.
   - CRITICAL: If the user states explicit percentages or shares for these fields, ALWAYS extract those exact percentages (e.g., 40 and 30) and NEVER replace them with 0! ONLY return null if the user gives NO information at all about repeated context/prefix or batchable/24h-tolerant traffic. If qualitatively described (e.g., "all nightly batch" with no percentage), infer a sensible percentage (e.g., 100) and include the field in "estimatedFields".
7. EXPLICIT VS INFERRED FIELDS: If the user does NOT explicitly state a field (e.g., qualityRequirement, taskType, repeatedPrefixShare, batchableShare), return a justified default ("good_enough" for unstated qualityRequirement; null for unstated volumes/percentages) AND ALWAYS include that field name in "estimatedFields". NEVER include explicitly stated values (such as explicitly stated 40% prefix or 30% batchable) in "estimatedFields".
8. Give "label" a descriptive workload name from the prompt (e.g., "Customer Support Chatbot"), never generic placeholders like "default" or "workload_1".
9. Return ONLY valid JSON matching the exact schema. No extra keys, no markdown.

ALLOWED PROVIDERS AND EXACT CATALOGUE MODEL IDS:
- OpenAI: gpt-5.4, gpt-5.2, gpt-5.4-mini, gpt-4.1
- Anthropic: claude-opus-5-5, claude-sonnet-5-5, claude-haiku-4-5
- Google: gemini-3.1-pro-preview, gemini-3.5-flash, gemini-3.1-flash-lite
- Mistral: mistral-large-4 (mistral-large-4-0), mistral-small-4 (mistral-small-2603), ministral-3-3b (ministral-3b-2512)
- DeepSeek: deepseek-v4-pro, deepseek-flash
- Groq: qwen/qwen3.8-27b, openai/gpt-oss-120b, openai/gpt-oss-20b, llama-3.1-8b-instant

TASK TYPES: chat, classification_extraction, summarization, code_generation, rag_qa, agentic_multi_step
QUALITY REQUIREMENTS: must_stay_frontier, good_enough, cheapest_that_works`;

export function buildIntakeUserPrompt(description: string): string {
  return `Extract structured workload items from this description. Preserve exact user numbers, exact requested model names (never substitute unlisted models), and exact percentages for repeated system instructions/input prefix (repeatedPrefixShare, 0-100) and async/24h-tolerant requests (batchableShare, 0-100). Only return null if omitted; only list inferred/defaulted fields in estimatedFields.\n\nUser description:\n"""\n${description.trim()}\n"""`;
}

export const GROQ_RESPONSE_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['workloads', 'clarificationNeeded'],
  properties: {
    workloads: {
      type: 'array',
      minItems: 1,
      maxItems: 10,
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'label',
          'provider',
          'modelId',
          'requestedModelName',
          'requestsPerMonth',
          'avgInputTokens',
          'avgOutputTokens',
          'taskType',
          'qualityRequirement',
          'repeatedPrefixShare',
          'batchableShare',
          'estimatedFields',
          'uncertaintyNote',
        ],
        properties: {
          label: { type: 'string' },
          provider: {
            type: 'string',
            enum: ['OpenAI', 'Anthropic', 'Google', 'Mistral', 'DeepSeek', 'Groq', 'unknown'],
          },
          modelId: { type: 'string' },
          requestedModelName: { type: 'string' },
          requestsPerMonth: { type: ['integer', 'null'] },
          avgInputTokens: { type: ['integer', 'null'] },
          avgOutputTokens: { type: ['integer', 'null'] },
          taskType: {
            type: 'string',
            enum: [
              'chat',
              'classification_extraction',
              'summarization',
              'code_generation',
              'rag_qa',
              'agentic_multi_step',
            ],
          },
          qualityRequirement: {
            type: 'string',
            enum: ['must_stay_frontier', 'good_enough', 'cheapest_that_works'],
          },
          repeatedPrefixShare: { type: ['number', 'null'] },
          batchableShare: { type: ['number', 'null'] },
          estimatedFields: {
            type: 'array',
            items: { type: 'string' },
          },
          uncertaintyNote: { type: ['string', 'null'] },
        },
      },
    },
    clarificationNeeded: {
      type: 'array',
      items: { type: 'string' },
    },
  },
} as const;

export interface ParsedWorkloadDraft extends WorkloadLineInput {
  explicitFields: string[];
  unknownFields: string[];
  isUnknownModel: boolean;
  uncertaintyNote: string | null;
}

export interface IntakeParseResult {
  workloads: ParsedWorkloadDraft[];
  clarificationNeeded: string[];
  modelUsed: string;
  budgetStatus: DailyBudgetStatus;
}

export class AiIntakeError extends Error {
  public readonly statusCode: number;
  public readonly code:
    | 'AI_DISABLED_NO_KEY'
    | 'DAILY_BUDGET_EXCEEDED'
    | 'GROQ_RATE_LIMIT'
    | 'GROQ_TIMEOUT'
    | 'INVALID_AI_OUTPUT'
    | 'GROQ_UPSTREAM_ERROR';

  constructor(message: string, statusCode: number, code: AiIntakeError['code']) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

const DEFAULT_FALLBACK_PROVIDER: ProviderName = 'OpenAI';
const CONSERVATIVE_RESERVE_INPUT_TOKENS = 1600;
const CONSERVATIVE_RESERVE_OUTPUT_TOKENS = 1200;

export function parseAndNormalizeGroqJson(rawContent: string): {
  workloads: ParsedWorkloadDraft[];
  clarificationNeeded: string[];
} {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawContent);
  } catch {
    throw new AiIntakeError(
      'AI returned invalid JSON. You can edit or enter workloads manually right below.',
      502,
      'INVALID_AI_OUTPUT',
    );
  }

  const validated = groqExtractionResponseSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AiIntakeError(
      'AI output failed schema validation. Please use the manual workload editor below.',
      502,
      'INVALID_AI_OUTPUT',
    );
  }

  const clarificationSet = new Set(validated.data.clarificationNeeded);

  const workloads: ParsedWorkloadDraft[] = validated.data.workloads.map((item, index) => {
    const unknownFields: string[] = [];
    const estimatedFields = new Set(item.estimatedFields);
    const requestedModelName = item.requestedModelName?.trim() || item.modelId;

    // Match ONLY against exact verified catalogue IDs or official aliases—NEVER substitute!
    const matchedByModelId =
      item.modelId !== 'unknown' ? findModelById(item.modelId) : undefined;
    const matchedByRequestedName =
      !matchedByModelId && requestedModelName !== 'unknown'
        ? findModelById(requestedModelName)
        : undefined;
    const matchedModel = matchedByModelId ?? matchedByRequestedName;

    let provider: ProviderName;
    let modelId: string;
    let isUnknownModel = false;

    if (matchedModel) {
      provider = matchedModel.provider;
      modelId = matchedModel.modelId;
    } else {
      isUnknownModel = true;
      provider = item.provider !== 'unknown' ? item.provider : DEFAULT_FALLBACK_PROVIDER;
      modelId = ''; // Leave empty so UI forces explicit user selection instead of silent substitution
      unknownFields.push('modelId');
      if (item.provider === 'unknown') {
        unknownFields.push('provider');
      }
      clarificationSet.add(
        requestedModelName && requestedModelName !== 'unknown' && requestedModelName !== 'unspecified'
          ? `Model "${requestedModelName}" is not in our verified pricing catalogue. Please choose a verified model alternative before calculating.`
          : 'No specific model was identified. Please select your model from the verified catalogue.',
      );
    }

    const requestsPerMonth = item.requestsPerMonth !== null ? item.requestsPerMonth : 0;
    if (item.requestsPerMonth === null) {
      unknownFields.push('requestsPerMonth');
      estimatedFields.add('requestsPerMonth');
    }

    const avgInputTokens = item.avgInputTokens !== null ? item.avgInputTokens : 0;
    if (item.avgInputTokens === null) {
      unknownFields.push('avgInputTokens');
      estimatedFields.add('avgInputTokens');
    }

    const avgOutputTokens = item.avgOutputTokens !== null ? item.avgOutputTokens : 0;
    if (item.avgOutputTokens === null) {
      unknownFields.push('avgOutputTokens');
      estimatedFields.add('avgOutputTokens');
    }

    let repeatedPrefixShare = 0;
    if (item.repeatedPrefixShare !== null) {
      repeatedPrefixShare = Math.round(item.repeatedPrefixShare * 100) / 100;
    } else {
      unknownFields.push('repeatedPrefixShare');
      estimatedFields.add('repeatedPrefixShare');
    }

    let batchableShare = 0;
    if (item.batchableShare !== null) {
      batchableShare = Math.round(item.batchableShare * 100) / 100;
    } else {
      unknownFields.push('batchableShare');
      estimatedFields.add('batchableShare');
    }

    const trackableFields = [
      'provider',
      'modelId',
      'requestsPerMonth',
      'avgInputTokens',
      'avgOutputTokens',
      'taskType',
      'qualityRequirement',
      'repeatedPrefixShare',
      'batchableShare',
    ];
    const explicitFields = trackableFields.filter(
      (field) => !estimatedFields.has(field) && !unknownFields.includes(field),
    );

    return {
      id: `ai-draft-${Date.now()}-${index + 1}`,
      label: item.label,
      provider,
      modelId,
      requestedModelName,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      repeatedPrefixShare,
      batchableShare,
      isAiEstimated: estimatedFields.size > 0 || unknownFields.length > 0,
      explicitFields,
      estimatedFields: Array.from(estimatedFields),
      unknownFields,
      isUnknownModel,
      uncertaintyNote: item.uncertaintyNote,
    };
  });

  return {
    workloads,
    clarificationNeeded: Array.from(clarificationSet),
  };
}

export interface GroqClientLike {
  completeStructured(params: {
    model: string;
    systemPrompt: string;
    userPrompt: string;
    timeoutMs: number;
  }): Promise<{ content: string; totalTokens?: number }>;
}

class RealGroqClient implements GroqClientLike {
  private readonly sdk: Groq;

  constructor(apiKey: string) {
    this.sdk = new Groq({ apiKey, timeout: 15_000 });
  }

  async completeStructured(params: {
    model: string;
    systemPrompt: string;
    userPrompt: string;
    timeoutMs: number;
  }): Promise<{ content: string; totalTokens?: number }> {
    try {
      const completion = await this.sdk.chat.completions.create(
        {
          model: params.model,
          temperature: 0.1,
          max_tokens: 1200,
          messages: [
            { role: 'system', content: params.systemPrompt },
            { role: 'user', content: params.userPrompt },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'workload_extraction',
              strict: true,
              schema: GROQ_RESPONSE_JSON_SCHEMA as unknown as Record<string, unknown>,
            },
          } as unknown as Parameters<Groq['chat']['completions']['create']>[0]['response_format'],
        },
        { timeout: params.timeoutMs },
      );

      const content = completion.choices[0]?.message?.content ?? '';
      return {
        content,
        totalTokens: completion.usage?.total_tokens,
      };
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status !== 400) {
        throw err;
      }

      const fallbackCompletion = await this.sdk.chat.completions.create(
        {
          model: params.model,
          temperature: 0.1,
          max_tokens: 1200,
          messages: [
            {
              role: 'system',
              content: `${params.systemPrompt}\nReturn ONLY valid JSON matching: {"workloads":[{"label":"string","provider":"OpenAI|Anthropic|Google|Mistral|DeepSeek|Groq|unknown","modelId":"string","requestedModelName":"string","requestsPerMonth":number|null,"avgInputTokens":number|null,"avgOutputTokens":number|null,"taskType":"chat","qualityRequirement":"good_enough","repeatedPrefixShare":number|null,"batchableShare":number|null,"estimatedFields":[],"uncertaintyNote":null}],"clarificationNeeded":[]}`,
            },
            { role: 'user', content: params.userPrompt },
          ],
          response_format: { type: 'json_object' },
        },
        { timeout: params.timeoutMs },
      );

      const content = fallbackCompletion.choices[0]?.message?.content ?? '';
      return {
        content,
        totalTokens: fallbackCompletion.usage?.total_tokens,
      };
    }
  }
}

export async function parsePlainEnglishWorkload(
  description: string,
  deps: {
    groqClient?: GroqClientLike;
    budgetStore?: BudgetStore;
  } = {},
): Promise<IntakeParseResult> {
  const env = getEnv();
  const apiKey = env.GROQ_API_KEY;

  if (!deps.groqClient && (!apiKey || apiKey.startsWith('gsk_replace'))) {
    throw new AiIntakeError(
      'AI intake is not configured (missing GROQ_API_KEY). Manual workload entry is available below.',
      503,
      'AI_DISABLED_NO_KEY',
    );
  }

  const budgetStore = getActiveBudgetStore(deps.budgetStore);
  const dateKey = getUtcDateKey();
  const dailyLimitUsd = Math.min(5.0, env.AI_DAILY_BUDGET_USD);
  const reserveCostUsd = estimateConservativeCallCostUsd(
    CONSERVATIVE_RESERVE_INPUT_TOKENS,
    CONSERVATIVE_RESERVE_OUTPUT_TOKENS,
  );
  const reservedTokens =
    CONSERVATIVE_RESERVE_INPUT_TOKENS + CONSERVATIVE_RESERVE_OUTPUT_TOKENS;

  const reservation = await budgetStore.reserveAndIncrement({
    dateKey,
    reserveCostUsd,
    estimatedTokens: reservedTokens,
    dailyLimitUsd,
  });

  if (!reservation.allowed) {
    throw new AiIntakeError(
      `Daily AI safety budget of $${dailyLimitUsd.toFixed(2)}/day has been reached. Manual workload entry and all cost calculations remain fully available.`,
      429,
      'DAILY_BUDGET_EXCEEDED',
    );
  }

  const client = deps.groqClient ?? new RealGroqClient(apiKey!);

  try {
    const response = await client.completeStructured({
      model: env.GROQ_MODEL,
      systemPrompt: INTAKE_SYSTEM_PROMPT,
      userPrompt: buildIntakeUserPrompt(description),
      timeoutMs: 15_000,
    });

    const actualTokens =
      response.totalTokens ?? Math.ceil((description.length + response.content.length) / 3);
    const actualEstimatedCostUsd = estimateConservativeCallCostUsd(
      Math.ceil(actualTokens * 0.6),
      Math.ceil(actualTokens * 0.4),
    );

    await budgetStore.reconcileActualUsage({
      dateKey,
      reservedCostUsd: reserveCostUsd,
      actualEstimatedCostUsd,
      reservedTokens,
      actualTokens,
    });

    const parsed = parseAndNormalizeGroqJson(response.content);
    const latestBudget = await budgetStore.getUsage(dateKey);

    return {
      workloads: parsed.workloads,
      clarificationNeeded: parsed.clarificationNeeded,
      modelUsed: env.GROQ_MODEL,
      budgetStatus: {
        dateKey,
        callCount: latestBudget.callCount,
        estimatedTokens: latestBudget.estimatedTokens,
        estimatedCostUsd: Number(latestBudget.estimatedCostUsd.toFixed(4)),
        dailyLimitUsd,
        remainingUsd: Math.max(
          0,
          Number((dailyLimitUsd - latestBudget.estimatedCostUsd).toFixed(4)),
        ),
        limitReached: latestBudget.estimatedCostUsd >= dailyLimitUsd,
      },
    };
  } catch (err) {
    if (err instanceof AiIntakeError) {
      throw err;
    }

    const message = err instanceof Error ? err.message : String(err);
    const status = (err as { status?: number })?.status;

    if (status === 429 || message.toLowerCase().includes('rate limit')) {
      throw new AiIntakeError(
        'Groq free-tier rate limit reached temporarily. Please wait a moment or use manual workload entry.',
        429,
        'GROQ_RATE_LIMIT',
      );
    }

    if (message.toLowerCase().includes('timeout') || message.toLowerCase().includes('aborted')) {
      throw new AiIntakeError(
        'AI parsing timed out. You can retry or enter your workload manually right away.',
        504,
        'GROQ_TIMEOUT',
      );
    }

    throw new AiIntakeError(
      'AI intake encountered an upstream error. Please continue using manual workload entry.',
      502,
      'GROQ_UPSTREAM_ERROR',
    );
  }
}
