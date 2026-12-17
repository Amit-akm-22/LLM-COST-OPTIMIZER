import { describe, expect, it } from 'vitest';
import {
  createMemoryBudgetStore,
  getDailyBudgetStatus,
} from '../src/services/ai/dailyBudgetGuard.js';
import {
  AiIntakeError,
  type GroqClientLike,
  INTAKE_SYSTEM_PROMPT,
  parseAndNormalizeGroqJson,
  parsePlainEnglishWorkload,
} from '../src/services/ai/intakeExtractor.js';

describe('AI Intake & Daily $5 Budget Protection — Regression Suite', () => {
  it('1. preserves exact GPT-4.1 model and exact 10k x 1500/500 volumes without substituting GPT-5.4', async () => {
    const validGroqJson = JSON.stringify({
      workloads: [
        {
          label: 'Chatbot',
          provider: 'OpenAI',
          modelId: 'gpt-4.1',
          requestedModelName: 'GPT-4.1',
          requestsPerMonth: 10_000,
          avgInputTokens: 1_500,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0,
          batchableShare: 0,
          estimatedFields: ['qualityRequirement'],
          uncertaintyNote: 'Quality requirement was not stated and defaulted to good_enough.',
        },
      ],
      clarificationNeeded: [],
    });

    const mockClient: GroqClientLike = {
      async completeStructured() {
        return { content: validGroqJson, totalTokens: 480 };
      },
    };

    const budgetStore = createMemoryBudgetStore();
    const res = await parsePlainEnglishWorkload(
      'I have a chatbot that handles 10,000 requests per month. Each request uses approximately 1,500 input tokens and 500 output tokens. I am currently using GPT-4.1. Calculate my monthly API cost.',
      { groqClient: mockClient, budgetStore },
    );

    expect(res.workloads).toHaveLength(1);
    const w = res.workloads[0]!;
    expect(w.modelId).toBe('gpt-4.1');
    expect(w.requestedModelName).toBe('GPT-4.1');
    expect(w.isUnknownModel).toBe(false);
    expect(w.requestsPerMonth).toBe(10_000);
    expect(w.avgInputTokens).toBe(1_500);
    expect(w.avgOutputTokens).toBe(500);
    expect(w.estimatedFields).toContain('qualityRequirement');
  });

  it('2. flags unknown models explicitly instead of silently substituting another model', () => {
    const unknownModelJson = JSON.stringify({
      workloads: [
        {
          label: 'Custom Chatbot',
          provider: 'unknown',
          modelId: 'unknown',
          requestedModelName: 'Llama-2-70B-Custom',
          requestsPerMonth: 10_000,
          avgInputTokens: 1_500,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0,
          batchableShare: 0,
          estimatedFields: ['qualityRequirement'],
          uncertaintyNote: 'Llama-2-70B-Custom is not in the catalogue.',
        },
      ],
      clarificationNeeded: [],
    });

    const parsed = parseAndNormalizeGroqJson(unknownModelJson);
    expect(parsed.workloads[0]!.isUnknownModel).toBe(true);
    expect(parsed.workloads[0]!.modelId).toBe('');
    expect(parsed.workloads[0]!.requestedModelName).toBe('Llama-2-70B-Custom');
    expect(parsed.clarificationNeeded.join(' ')).toContain('Llama-2-70B-Custom');
  });

  it('3. rejects invalid JSON and unexpected schema fields cleanly', () => {
    expect(() => parseAndNormalizeGroqJson('{bad json')).toThrowError(AiIntakeError);

    const extraPropJson = JSON.stringify({
      workloads: [
        {
          label: 'Chatbot',
          provider: 'OpenAI',
          modelId: 'gpt-4.1',
          requestedModelName: 'GPT-4.1',
          requestsPerMonth: 10_000,
          avgInputTokens: 1_500,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0,
          batchableShare: 0,
          estimatedFields: [],
          uncertaintyNote: null,
          inventedPriceUsd: 99.9,
        },
      ],
      clarificationNeeded: [],
    });

    expect(() => parseAndNormalizeGroqJson(extraPropJson)).toThrowError(
      /failed schema validation/i,
    );
  });

  it('4. enforces hard $5/day AI spend cap and maps rate limits/timeouts cleanly', async () => {
    const budgetStore = createMemoryBudgetStore();
    const dateKey = new Date().toISOString().slice(0, 10);

    await budgetStore.reserveAndIncrement({
      dateKey,
      reserveCostUsd: 4.998,
      estimatedTokens: 1_000_000,
      dailyLimitUsd: 5.0,
    });

    const shouldNotRunClient: GroqClientLike = {
      async completeStructured() {
        throw new Error('Should NEVER call Groq once daily budget cap is reached');
      },
    };

    await expect(
      parsePlainEnglishWorkload('We run 50k RAG queries a month on Claude Sonnet.', {
        groqClient: shouldNotRunClient,
        budgetStore,
      }),
    ).rejects.toMatchObject({
      code: 'DAILY_BUDGET_EXCEEDED',
      statusCode: 429,
    });

    const status = await getDailyBudgetStatus(budgetStore);
    expect(status.estimatedCostUsd).toBeLessThanOrEqual(5.0);

    const freshStore = createMemoryBudgetStore();
    const rateLimitClient: GroqClientLike = {
      async completeStructured() {
        const err = new Error('429 Rate limit reached') as Error & { status: number };
        err.status = 429;
        throw err;
      },
    };

    await expect(
      parsePlainEnglishWorkload('Describe my 50,000 requests/month chatbot workload.', {
        groqClient: rateLimitClient,
        budgetStore: freshStore,
      }),
    ).rejects.toMatchObject({
      code: 'GROQ_RATE_LIMIT',
      statusCode: 429,
    });
  });

  it('5. extracts explicit repeated-prefix (40%) and batchable (30%) percentages separately from inferred fields', async () => {
    let capturedSystem = '';
    let capturedUser = '';
    const client: GroqClientLike = {
      async completeStructured(params) {
        capturedSystem = params.systemPrompt;
        capturedUser = params.userPrompt;
        return {
          content: JSON.stringify({
            workloads: [
              {
                label: 'Customer Support Chatbot',
                provider: 'OpenAI',
                modelId: 'gpt-5.4',
                requestedModelName: 'GPT-5.4',
                requestsPerMonth: 10_000,
                avgInputTokens: 1_500,
                avgOutputTokens: 500,
                taskType: 'chat',
                qualityRequirement: 'good_enough',
                repeatedPrefixShare: 40,
                batchableShare: 30,
                estimatedFields: ['qualityRequirement'],
                uncertaintyNote: null,
              },
            ],
            clarificationNeeded: [],
          }),
          totalTokens: 520,
        };
      },
    };

    const res = await parsePlainEnglishWorkload(
      'I run a chatbot on GPT-5.4 with 10,000 requests/month, 1,500 input tokens, 500 output tokens, 40% repeated input prefix share, and 30% batchable requests.',
      { groqClient: client, budgetStore: createMemoryBudgetStore() },
    );

    expect(capturedSystem).toContain('repeatedPrefixShare');
    expect(capturedSystem).toContain('batchableShare');
    expect(capturedUser).toContain('40%');
    expect(capturedUser).toContain('30%');

    const w = res.workloads[0]!;
    expect(w.repeatedPrefixShare).toBe(40);
    expect(w.batchableShare).toBe(30);
    expect(w.explicitFields).toContain('repeatedPrefixShare');
    expect(w.explicitFields).toContain('batchableShare');
    expect(w.estimatedFields).not.toContain('repeatedPrefixShare');
    expect(w.estimatedFields).not.toContain('batchableShare');
    expect(w.estimatedFields).toContain('qualityRequirement');
    expect(w.unknownFields).toEqual([]);
  });

  it('6. instructs semantic mapping for repeated system instructions & 24h deferrable requests and preserves decimals/explicit 0%', () => {
    expect(INTAKE_SYSTEM_PROMPT).toMatch(/repeated system instructions/i);
    expect(INTAKE_SYSTEM_PROMPT).toMatch(/can wait up to 24 hours/i);

    const parsed = parseAndNormalizeGroqJson(
      JSON.stringify({
        workloads: [
          {
            label: 'Docs Extraction',
            provider: 'OpenAI',
            modelId: 'gpt-5.4',
            requestedModelName: 'GPT-5.4',
            requestsPerMonth: 25_000,
            avgInputTokens: 2_000,
            avgOutputTokens: 300,
            taskType: 'classification_extraction',
            qualityRequirement: 'good_enough',
            repeatedPrefixShare: 37.5,
            batchableShare: 0,
            estimatedFields: [],
            uncertaintyNote: null,
          },
        ],
        clarificationNeeded: [],
      }),
    );

    const w = parsed.workloads[0]!;
    expect(w.repeatedPrefixShare).toBe(37.5);
    expect(w.batchableShare).toBe(0);
    expect(w.explicitFields).toContain('repeatedPrefixShare');
    expect(w.explicitFields).toContain('batchableShare');
    expect(w.unknownFields).toEqual([]);
  });

  it('7. defaults missing (null) percentages and volumes to 0 cleanly, marks them inferred/unknown, and rejects >100% shares', () => {
    const missingParsed = parseAndNormalizeGroqJson(
      JSON.stringify({
        workloads: [
          {
            label: 'Partial Workload',
            provider: 'OpenAI',
            modelId: 'gpt-4.1',
            requestedModelName: 'GPT-4.1',
            requestsPerMonth: null,
            avgInputTokens: 1_500,
            avgOutputTokens: null,
            taskType: 'chat',
            qualityRequirement: 'good_enough',
            repeatedPrefixShare: null,
            batchableShare: null,
            estimatedFields: ['qualityRequirement'],
            uncertaintyNote: 'Missing volume and prefix/batch shares.',
          },
        ],
        clarificationNeeded: [],
      }),
    );

    const w = missingParsed.workloads[0]!;
    expect(w.requestsPerMonth).toBe(0);
    expect(w.avgInputTokens).toBe(1_500);
    expect(w.avgOutputTokens).toBe(0);
    expect(w.repeatedPrefixShare).toBe(0);
    expect(w.batchableShare).toBe(0);
    expect(w.unknownFields).toEqual([
      'requestsPerMonth',
      'avgOutputTokens',
      'repeatedPrefixShare',
      'batchableShare',
    ]);
    expect(w.estimatedFields).toContain('repeatedPrefixShare');
    expect(w.estimatedFields).toContain('batchableShare');
    expect(w.explicitFields).toContain('avgInputTokens');
    expect(w.explicitFields).not.toContain('repeatedPrefixShare');

    const invalidPct = JSON.stringify({
      workloads: [
        {
          label: 'Bad Pct',
          provider: 'OpenAI',
          modelId: 'gpt-5.4',
          requestedModelName: 'GPT-5.4',
          requestsPerMonth: 10_000,
          avgInputTokens: 1_000,
          avgOutputTokens: 200,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 145,
          batchableShare: -5,
          estimatedFields: [],
          uncertaintyNote: null,
        },
      ],
      clarificationNeeded: [],
    });

    expect(() => parseAndNormalizeGroqJson(invalidPct)).toThrowError(
      /failed schema validation/i,
    );
  });
});
