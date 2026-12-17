import { describe, expect, it } from 'vitest';
import { findModelById, MODEL_CATALOGUE } from '../src/data/modelCatalogue.js';
import { analyzeWorkloads } from '../src/services/optimizer/costEngine.js';
import { simulateSmartRouting } from '../src/services/optimizer/routingSimulator.js';
import type { WorkloadLineInput } from '../src/types/domain.js';

function makeWorkload(overrides: Partial<WorkloadLineInput> = {}): WorkloadLineInput {
  return {
    id: 'wl-test-1',
    label: 'Test Workload',
    provider: 'OpenAI',
    modelId: 'gpt-5.4',
    requestsPerMonth: 10_000,
    avgInputTokens: 1_500,
    avgOutputTokens: 500,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}

describe('Deterministic Cost Optimization Engine — Regression Suite', () => {
  it('1 & 2 & 3. computes exact 15M input / 5M output tokens and preserves GPT-4.1 baseline ($70.00/mo)', () => {
    const gpt41Workload = makeWorkload({
      label: 'Support Chatbot',
      provider: 'OpenAI',
      modelId: 'gpt-4.1', // $2.00/1M in, $8.00/1M out (deprecated baseline)
      requestedModelName: 'GPT-4.1',
      requestsPerMonth: 10_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0,
      batchableShare: 0,
      estimatedFields: ['qualityRequirement'],
    });

    const result = analyzeWorkloads([gpt41Workload]);
    const item = result.workloads[0]!;

    // Exact token volume checks (never 100M / 20M)
    expect(item.requestsPerMonth).toBe(10_000);
    expect(item.avgInputTokens).toBe(1_500);
    expect(item.avgOutputTokens).toBe(500);
    expect(item.monthlyInputTokens).toBe(15_000_000);
    expect(item.monthlyOutputTokens).toBe(5_000_000);

    // Exact GPT-4.1 baseline: 15 * $2.00 + 5 * $8.00 = $30 + $40 = $70.00
    expect(item.currentModelId).toBe('gpt-4.1');
    expect(item.requestedModelName).toBe('GPT-4.1');
    expect(item.steps.baselineCost).toBeCloseTo(70.0, 4);
    expect(item.qualityRequirementInferred).toBe(true);
    expect(result.totals.currentMonthlyCost).toBe(70);
  });

  it('4. rejects unknown models rather than silently substituting another model', () => {
    const unknown = makeWorkload({ modelId: 'non-existent-model-xyz' });
    expect(() => analyzeWorkloads([unknown])).toThrowError(/Unknown model ID/i);
  });

  it('5 & 6. produces $0 caching & $0 batch savings at 0% shares and never recommends them as immediate wins', () => {
    const workload = makeWorkload({
      provider: 'OpenAI',
      modelId: 'gpt-4.1',
      requestsPerMonth: 10_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 500,
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });

    const result = analyzeWorkloads([workload]);
    const item = result.workloads[0]!;

    expect(item.steps.cachingSavings).toBe(0);
    expect(item.steps.batchSavings).toBe(0);
    expect(result.totals.savingsByLever.promptCaching).toBe(0);
    expect(result.totals.savingsByLever.batchPricing).toBe(0);

    // Actionable recommendations MUST NOT recommend caching or batching when $0
    const joinedActionable = item.actionableRecommendations.join(' ');
    expect(joinedActionable).not.toMatch(/Enable prompt caching/i);
    expect(joinedActionable).not.toMatch(/Route .* asynchronous traffic/i);

    // Non-applicable levers MUST explain why
    expect(item.nonApplicableLevers.map((l) => l.lever)).toContain('Prompt Caching');
    expect(item.nonApplicableLevers.map((l) => l.lever)).toContain('Batch Processing');
  });

  it('7. computes smart routing costs separately across actual primary and routed traffic portions', () => {
    // Agentic multi-step with good_enough anchors primary at Frontier (tier 3)
    // and routes 35% of real-time traffic to an eligible Strong Mid-tier (tier 2) model.
    const agenticWorkload = makeWorkload({
      provider: 'Anthropic',
      modelId: 'claude-opus-5-5',
      requestsPerMonth: 100_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: 'agentic_multi_step',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });

    const result = analyzeWorkloads([agenticWorkload]);
    const item = result.workloads[0]!;

    expect(item.routingDetail.applied).toBe(true);
    expect(item.routingDetail.routedTrafficSharePercent).toBe(35);
    expect(item.routingDetail.primarySharePercent).toBe(65);
    expect(item.routingDetail.primarySliceCost).not.toBeNull();
    expect(item.routingDetail.routedSliceCost).not.toBeNull();
    expect(
      item.routingDetail.primarySliceCost! + item.routingDetail.routedSliceCost!,
    ).toBeCloseTo(item.steps.afterRoutingCost!, 6);
    expect(item.steps.routingSavings).toBeGreaterThan(0);
  });

  it('8. applies the hypothetical 20% Meterline committed capacity discount with explicit disclosure', () => {
    const workload = makeWorkload({
      provider: 'OpenAI',
      modelId: 'gpt-5.4-mini',
      requestsPerMonth: 20_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'must_stay_frontier',
    });

    const result = analyzeWorkloads([workload], { preferSameProvider: true });
    const s = result.workloads[0]!.steps;

    expect(s.afterCommittedCapacityCost).toBeCloseTo(s.afterRoutingCost! * 0.8, 6);
    expect(s.committedCapacitySavings).toBeCloseTo(s.afterRoutingCost! * 0.2, 6);
    expect(result.committedCapacityDisclaimer.toLowerCase()).toContain('assignment assumption');
  });

  it('9. guarantees no double-counting across overlapping caching, batching, routing, and Groq non-stacking', () => {
    const openaiMixed = makeWorkload({
      provider: 'OpenAI',
      modelId: 'gpt-5.4',
      requestsPerMonth: 100_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 800,
      taskType: 'agentic_multi_step',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 75,
      batchableShare: 60,
    });

    const res1 = analyzeWorkloads([openaiMixed]);
    const s1 = res1.workloads[0]!.steps;
    const sum1 =
      s1.downgradeSavings +
      s1.cachingSavings +
      s1.batchSavings +
      s1.routingSavings +
      s1.committedCapacitySavings;

    expect(sum1).toBeCloseTo(s1.totalSavings, 6);
    expect(s1.baselineCost! - s1.afterCommittedCapacityCost!).toBeCloseTo(s1.totalSavings, 6);

    // Groq GPT-OSS 120B verified pricing ($0.33/$0.71, $0.17 cached) forbids batch+cache stacking:
    // Both 50% cache and 50% batch use non-stacking intersection without multiplying discounts.
    const groqWorkload = makeWorkload({
      provider: 'Groq',
      modelId: 'openai/gpt-oss-120b',
      requestsPerMonth: 50_000,
      avgInputTokens: 2_000, // 100M in -> $33.00
      avgOutputTokens: 500, // 25M out -> $17.75 -> $50.75 baseline
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 50,
      batchableShare: 50,
    });

    const groqRes = analyzeWorkloads([groqWorkload], { preferSameProvider: true });
    const sg = groqRes.workloads[0]!.steps;
    expect(sg.baselineCost).toBeCloseTo(50.75, 4);
    expect(
      sg.downgradeSavings +
        sg.cachingSavings +
        sg.batchSavings +
        sg.routingSavings +
        sg.committedCapacitySavings,
    ).toBeCloseTo(sg.totalSavings, 6);
  });

  it('selects cheapest eligible model using actual input/output token mix and enforces quality gates', () => {
    // Output-heavy workload: 100M input vs 100M output -> ministral-3-3b ($0.10/$0.10 = $20) beats gpt-oss-20b ($0.17/$0.36 = $53)
    const outputHeavy = makeWorkload({
      provider: 'OpenAI',
      modelId: 'gpt-5.4',
      requestsPerMonth: 100_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 1_000,
      taskType: 'summarization',
      qualityRequirement: 'cheapest_that_works',
    });

    const outputRes = analyzeWorkloads([outputHeavy]);
    expect(outputRes.workloads[0]!.recommendedModelId).toBe('ministral-3-3b');

    // must_stay_frontier prevents downgrades below tier 3 and never picks deprecated gpt-4.1
    const frontier = makeWorkload({
      provider: 'Anthropic',
      modelId: 'claude-opus-5-5',
      taskType: 'agentic_multi_step',
      qualityRequirement: 'must_stay_frontier',
    });
    const frontierRes = analyzeWorkloads([frontier]);
    expect(frontierRes.workloads[0]!.topThreeModels.every((m) => m.capabilityScore === 3)).toBe(true);
    expect(frontierRes.workloads[0]!.recommendedModelId).not.toBe('gpt-4.1');
  });

  it('enforces caching minimum token thresholds and handles enterprise null pricing + DeepSeek rules', () => {
    const haikuBelowMin = makeWorkload({
      provider: 'Anthropic',
      modelId: 'claude-haiku-4-5',
      requestsPerMonth: 50_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 200,
      taskType: 'code_generation',
      qualityRequirement: 'cheapest_that_works',
      repeatedPrefixShare: 50,
    });
    const haikuRes = analyzeWorkloads([haikuBelowMin], { preferSameProvider: true });
    expect(haikuRes.workloads[0]!.steps.cachingSavings).toBe(0);

    const enterprise = makeWorkload({
      provider: 'Groq',
      modelId: 'llama-3.1-8b-instant',
      requestsPerMonth: 100_000,
      avgInputTokens: 500,
      avgOutputTokens: 100,
    });
    const entRes = analyzeWorkloads([enterprise]);
    expect(entRes.workloads[0]!.hasUnpricedCurrentModel).toBe(true);
    expect(entRes.workloads[0]!.steps.baselineCost).toBeNull();
    expect(entRes.totals.monthlySavings).toBe(0);

    const deepseek = makeWorkload({
      provider: 'DeepSeek',
      modelId: 'deepseek-flash',
      requestsPerMonth: 100_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      batchableShare: 100,
      deepseekTrafficProfile: 'peak',
    });
    const dsRes = analyzeWorkloads([deepseek], { preferSameProvider: true });
    expect(dsRes.workloads[0]!.steps.baselineCost).toBeCloseTo(90.0, 4);
    expect(dsRes.workloads[0]!.steps.batchSavings).toBe(0);

    expect(MODEL_CATALOGUE.length).toBe(19);
  });

  it('10. enforces unsupported caching ($0) on Ministral 3 3B and Mistral Small 4', () => {
    const ministral = makeWorkload({
      provider: 'Mistral',
      modelId: 'ministral-3-3b',
      requestsPerMonth: 100_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: 'classification_extraction',
      qualityRequirement: 'cheapest_that_works',
      repeatedPrefixShare: 80,
      batchableShare: 0,
    });

    const res = analyzeWorkloads([ministral], {
      preferSameProvider: true,
      enableModelDowngrade: false,
      enableSmartRouting: false,
      enableCommittedCapacity: false,
    });
    const step = res.workloads[0]!.steps;
    expect(step.baselineCost).toBeCloseTo(25.0, 6);
    expect(step.cachingSavings).toBe(0);
    expect(step.afterCommittedCapacityCost).toBeCloseTo(25.0, 6);
    expect(res.workloads[0]!.nonApplicableLevers.map((l) => l.lever)).toContain('Prompt Caching');
  });

  it('11. Scenario 1: Google Gemini 3.5 Flash (40k x 2,500 in / 500 out, 40% prefix, 0% batch) honors 4,096-token cache min', () => {
    const geminiWorkload = makeWorkload({
      label: 'Customer Support Chatbot',
      provider: 'Google',
      modelId: 'gemini-3.5-flash',
      requestsPerMonth: 40_000,
      avgInputTokens: 2_500,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 40,
      batchableShare: 0,
    });

    const res = analyzeWorkloads([geminiWorkload]);
    const item = res.workloads[0]!;
    expect(item.monthlyInputTokens).toBe(100_000_000);
    expect(item.monthlyOutputTokens).toBe(20_000_000);
    // 100M * $1.50 + 20M * $9.00 = $150 + $180 = $330.00
    expect(item.steps.baselineCost).toBeCloseTo(330.0, 6);
    // 40% of 2,500 = 1,000 repeated tokens < 4,096 minCacheTokens -> $0 caching & $0 batch
    expect(item.steps.cachingSavings).toBe(0);
    expect(item.steps.batchSavings).toBe(0);
    // Mistral Small 4 ($0.15/$0.60) & DeepSeek Flash ($0.15/$0.60) have equal token rates -> $0 routing
    expect(item.steps.routingSavings).toBe(0);
    expect(item.steps.afterRoutingCost).toBeCloseTo(27.0, 12);
    expect(item.steps.afterCommittedCapacityCost).toBeCloseTo(21.6, 12);
    expect(item.steps.stageDetails).toHaveLength(6);
  });

  it('12. Scenario 3: produces exactly $0 savings across disabled downgrade, routing, and committed capacity', () => {
    const disabledAll = makeWorkload({
      provider: 'OpenAI',
      modelId: 'gpt-4.1',
      requestsPerMonth: 10_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 500,
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });

    const res = analyzeWorkloads([disabledAll], {
      enableModelDowngrade: false,
      enableSmartRouting: false,
      enableCommittedCapacity: false,
    });
    const s = res.workloads[0]!.steps;
    expect(s.baselineCost).toBeCloseTo(70.0, 6);
    expect(s.downgradeSavings).toBe(0);
    expect(s.cachingSavings).toBe(0);
    expect(s.batchSavings).toBe(0);
    expect(s.routingSavings).toBe(0);
    expect(s.committedCapacitySavings).toBe(0);
    expect(s.totalSavings).toBe(0);
    expect(s.afterCommittedCapacityCost).toBeCloseTo(70.0, 6);
  });

  it('13. Scenario 4: equal-priced models (Mistral Small 4 vs DeepSeek Flash) yield $0 routing even with 40% repeated prefix', () => {
    const mistralSmall = findModelById('mistral-small-4')!;
    const deepseekFlash = findModelById('deepseek-flash')!;
    // Both have $0.15/1M input and $0.60/1M output (DeepSeek off-peak).
    // Even when 40% repeated prefix is present (which Mistal Small 4 cannot cache),
    // Smart Routing must NOT claim phantom savings via unmatched caching arbitrage!
    const workload = makeWorkload({
      provider: 'Mistral',
      modelId: 'mistral-small-4',
      requestsPerMonth: 100_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 1_000,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 40,
      batchableShare: 0,
    });

    const routing = simulateSmartRouting({
      workload,
      primaryModel: mistralSmall,
      postBatchCost: 75.0,
      preferSameProvider: false,
      candidatePool: [mistralSmall, deepseekFlash],
    });

    expect(routing.detail.applied).toBe(false);
    expect(routing.detail.routedModelId).toBeNull();
    expect(routing.postRoutingCost).toBeCloseTo(75.0, 12);
    expect(routing.detail.reason).toMatch(/not cheaper/i);
  });

  it('14. Scenario 5: aggregates three multi-provider workloads independently without cross-contamination', () => {
    const wl1 = makeWorkload({
      id: 's5-1',
      label: 'Frontier Code Assistant',
      provider: 'Anthropic',
      modelId: 'claude-opus-5-5',
      requestsPerMonth: 25_000,
      avgInputTokens: 3_000,
      avgOutputTokens: 1_000,
      taskType: 'code_generation',
      qualityRequirement: 'must_stay_frontier',
      repeatedPrefixShare: 50,
      batchableShare: 0,
    });
    const wl2 = makeWorkload({
      id: 's5-2',
      label: 'Support Chatbot',
      provider: 'Google',
      modelId: 'gemini-3.5-flash',
      requestsPerMonth: 40_000,
      avgInputTokens: 2_500,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 40,
      batchableShare: 0,
    });
    const wl3 = makeWorkload({
      id: 's5-3',
      label: 'Nightly Classification',
      provider: 'OpenAI',
      modelId: 'gpt-4.1',
      requestsPerMonth: 200_000,
      avgInputTokens: 600,
      avgOutputTokens: 100,
      taskType: 'classification_extraction',
      qualityRequirement: 'cheapest_that_works',
      repeatedPrefixShare: 0,
      batchableShare: 100,
    });

    const singleResults = [
      analyzeWorkloads([wl1]).workloads[0]!,
      analyzeWorkloads([wl2]).workloads[0]!,
      analyzeWorkloads([wl3]).workloads[0]!,
    ];
    const combined = analyzeWorkloads([wl1, wl2, wl3]);

    const expectedBaseline = singleResults.reduce((acc, w) => acc + (w.steps.baselineCost ?? 0), 0);
    const expectedOptimized = singleResults.reduce(
      (acc, w) => acc + (w.steps.afterCommittedCapacityCost ?? 0),
      0,
    );
    expect(combined.totals.currentMonthlyCost).not.toBeNull();
    expect(combined.totals.optimizedMonthlyCost).not.toBeNull();
    expect(combined.totals.currentMonthlyCost!).toBeCloseTo(expectedBaseline, 6);
    expect(combined.totals.optimizedMonthlyCost!).toBeCloseTo(expectedOptimized, 6);
    expect(
      combined.totals.currentMonthlyCost! - combined.totals.optimizedMonthlyCost!,
    ).toBeCloseTo(combined.totals.monthlySavings, 6);
  });

  it('15. 100 req × 100 in / 100 out (GPT-5.4 -> Mistral Small 4, 35% prefix, 25% batch): preserves full sub-cent precision and exact lever reconciliation', () => {
    const tinyWorkload = makeWorkload({
      id: 'wl-tiny-100',
      label: 'Micro Test Workload',
      provider: 'OpenAI',
      modelId: 'gpt-5.4',
      requestsPerMonth: 100,
      avgInputTokens: 100,
      avgOutputTokens: 100,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 35,
      batchableShare: 25,
    });

    const res = analyzeWorkloads([tinyWorkload]);
    const item = res.workloads[0]!;
    const s = item.steps;

    // 10,000 input tokens & 10,000 output tokens (0.01M each)
    expect(item.monthlyInputTokens).toBe(10_000);
    expect(item.monthlyOutputTokens).toBe(10_000);

    // GPT-5.4 baseline: 0.01 * $2.50 + 0.01 * $15.00 = $0.025 + $0.15 = $0.175
    expect(item.currentModelId).toBe('gpt-5.4');
    expect(s.baselineCost).toBeCloseTo(0.175, 12);

    // Mistral Small 4 ($0.15/$0.60): 0.01 * $0.15 + 0.01 * $0.60 = $0.0075
    expect(item.recommendedModelId).toBe('mistral-small-4');
    expect(s.afterDowngradeCost).toBeCloseTo(0.0075, 12);
    expect(s.downgradeSavings).toBeCloseTo(0.1675, 12);

    // 35% repeated prefix on Mistral Small 4 yields $0 because official cached rate is null ("-")
    expect(s.cachingSavings).toBe(0);
    expect(s.afterCachingCost).toBeCloseTo(0.0075, 12);
    expect(item.nonApplicableLevers.find((l) => l.lever === 'Prompt Caching')?.reason).toMatch(
      /does not publish a cached-input price/i,
    );

    // 25% batchable share on Mistral Small 4 (50% off -> $0.075/$0.30): saves 0.0075 * 0.25 * 0.5 = 0.0009375 (7 decimals!)
    expect(s.batchSavings).toBeCloseTo(0.0009375, 12);
    expect(s.afterBatchCost).toBeCloseTo(0.0065625, 12);

    // DeepSeek Flash also cannot use caching (35 < 64 tokens min), so same $0.15/$0.60 rates -> $0 routing savings
    expect(s.routingSavings).toBe(0);
    expect(s.afterRoutingCost).toBeCloseTo(0.0065625, 12);

    // Assumed 20% committed capacity discount: 0.0065625 * 0.20 = 0.0013125; final = 0.00525
    expect(s.committedCapacitySavings).toBeCloseTo(0.0013125, 12);
    expect(s.afterCommittedCapacityCost).toBeCloseTo(0.00525, 12);

    // Sub-cent batch savings must appear in actionableRecommendations, NOT hidden under $0 levers
    expect(item.actionableRecommendations.join(' ')).toMatch(/Batch API.*\$0\.000938\/mo.*below \$0\.01/i);
    expect(item.nonApplicableLevers.map((l) => l.lever)).not.toContain('Batch Processing');

    // Exact lever reconciliation: sum === totalSavings === baseline - final
    const leverSum =
      s.downgradeSavings +
      s.cachingSavings +
      s.batchSavings +
      s.routingSavings +
      s.committedCapacitySavings;
    expect(leverSum).toBeCloseTo(s.totalSavings, 12);
    expect(s.baselineCost! - s.afterCommittedCapacityCost!).toBeCloseTo(s.totalSavings, 12);
    expect(res.totals.monthlySavings).toBeCloseTo(0.16975, 12);
  });

  it('16. never routes to a more expensive model (e.g., Peak DeepSeek or flagship candidates)', () => {
    const mistralSmall = findModelById('mistral-small-4')!;
    const deepseekFlash = findModelById('deepseek-flash')!;
    const gpt54 = findModelById('gpt-5.4')!;

    // DeepSeek Peak ($0.30/$1.20) is 2x more expensive than Mistral Small 4 ($0.15/$0.60); GPT-5.4 is $2.50/$15.00
    const peakWorkload = makeWorkload({
      provider: 'Mistral',
      modelId: 'mistral-small-4',
      requestsPerMonth: 50_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 40,
      batchableShare: 0,
      deepseekTrafficProfile: 'peak',
    });

    const routing = simulateSmartRouting({
      workload: peakWorkload,
      primaryModel: mistralSmall,
      postBatchCost: 30.0,
      preferSameProvider: false,
      candidatePool: [mistralSmall, deepseekFlash, gpt54],
    });

    expect(routing.detail.applied).toBe(false);
    expect(routing.detail.routedModelId).toBeNull();
    expect(routing.postRoutingCost).toBeCloseTo(30.0, 12);
  });

  it('17. genuinely cheaper routed model produces exact mathematical savings and recalculates committed capacity cleanly', () => {
    // Agentic multi-step with good_enough keeps primary at Tier 3 (Mistral Large 4 at $0.70/$2.10 under preferSameProvider: true)
    // and routes 35% of real-time traffic (since batchableShare = 20%, real-time = 80%, routed = 0.80 * 0.35 = 28% total)
    // to Mistral Small 4 ($0.15/$0.60, Tier 2 — eligible for 35% easy agentic path, WAIT: agentic score on Small 4 is 1! Use DeepSeek V4 Pro -> DeepSeek Flash!).
    // DeepSeek V4 Pro ($0.66/$1.98, Tier 3) -> DeepSeek Flash ($0.15/$0.60, Tier 2 on agentic_multi_step!), off-peak, 0% prefix, 20% batch (DeepSeek has no Batch API so real-time stays 80%):
    // Wait: DeepSeek supportsBatch: false -> all 100% runs real-time! Easy routed = 35% of 100% = 35M in / 3.5M out:
    // Primary V4 Pro: 100M * 0.66 + 10M * 1.98 = $66 + $19.80 = $85.80/mo
    // 65% Primary V4 Pro slice: 0.65 * $85.80 = $55.77
    // 35% Routed DeepSeek Flash slice: 35M * 0.15 + 3.5M * 0.60 = $5.25 + $2.10 = $7.35
    // Post-routing cost = $55.77 + $7.35 = $63.12 (Routing savings = $85.80 - $63.12 = $22.68)
    // Subsequent Committed Capacity (20%): $63.12 * 0.20 = $12.624 saved -> final = $50.496
    const deepseekAgent = makeWorkload({
      provider: 'DeepSeek',
      modelId: 'deepseek-v4-pro',
      requestsPerMonth: 100_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 100,
      taskType: 'agentic_multi_step',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0,
      batchableShare: 0,
      deepseekTrafficProfile: 'off_peak',
    });

    const res = analyzeWorkloads([deepseekAgent], {
      preferSameProvider: true,
      enableModelDowngrade: true,
      enableSmartRouting: true,
      enableCommittedCapacity: true,
    });
    const s = res.workloads[0]!.steps;
    const rd = res.workloads[0]!.routingDetail;

    expect(s.baselineCost).toBeCloseTo(85.8, 12);
    expect(s.downgradeSavings).toBe(0);
    expect(s.cachingSavings).toBe(0);
    expect(s.batchSavings).toBe(0);

    expect(rd.applied).toBe(true);
    expect(rd.primaryModelId).toBe('deepseek-v4-pro');
    expect(rd.routedModelId).toBe('deepseek-flash');
    expect(rd.primarySharePercent).toBe(65);
    expect(rd.routedTrafficSharePercent).toBe(35);
    expect(rd.primarySliceCost).toBeCloseTo(55.77, 12);
    expect(rd.routedSliceCost).toBeCloseTo(7.35, 12);

    expect(s.routingSavings).toBeCloseTo(22.68, 12);
    expect(s.afterRoutingCost).toBeCloseTo(63.12, 12);
    expect(s.committedCapacitySavings).toBeCloseTo(12.624, 12);
    expect(s.afterCommittedCapacityCost).toBeCloseTo(50.496, 12);

    const sumLevers =
      s.downgradeSavings +
      s.cachingSavings +
      s.batchSavings +
      s.routingSavings +
      s.committedCapacitySavings;
    expect(sumLevers).toBeCloseTo(s.totalSavings, 12);
    expect(s.baselineCost! - s.afterCommittedCapacityCost!).toBeCloseTo(s.totalSavings, 12);
  });
});
