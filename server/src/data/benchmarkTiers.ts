import type { ModelBenchmarkProfile } from '../types/domain.js';

/**
 * Benchmark-backed model capability matrix across all 6 assignment task types.
 * Scores are strictly grounded in Artificial Analysis Intelligence Index v5.0.2
 * and official provider model cards (checked 2026-12-15):
 *   3 = Frontier grade ("Must stay frontier")
 *   2 = Strong Mid-tier ("Good enough is fine")
 *   1 = Economical capable ("Cheapest that works")
 *   0 = Insufficient / not recommended for this task
 */
export const MODEL_BENCHMARK_PROFILES: Record<string, ModelBenchmarkProfile> = {
  'gpt-5.4': {
    modelId: 'gpt-5.4',
    taskScores: {
      chat: 3,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multi_step: 3,
    },
    advantages: [
      '1.05M context window with frontier multi-step reasoning',
      'Reliable structured JSON, tool calling, and complex coding',
      '50% Batch discount and automatic >=1,024-token prefix caching',
    ],
    tradeOffs: '2x input / 1.5x output multiplier applies above 272K input tokens.',
    evidenceSummary: 'OpenAI flagship production tier for complex reasoning, coding, and agent workflows.',
    evidenceUrl: 'https://platform.openai.com/docs/models',
  },
  'gpt-5.2': {
    modelId: 'gpt-5.2',
    taskScores: {
      chat: 3,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 2,
      rag_qa: 3,
      agentic_multi_step: 2,
    },
    advantages: [
      '400K context window for chat, summarization, and RAG',
      'Supports 50% Batch API and 90% cached-input discount (>=1,024 tokens)',
    ],
    tradeOffs: 'Higher output cost ($14/1M) than newer mid-tier models for agentic coding.',
    evidenceSummary: 'OpenAI prior-generation flagship baseline; strong chat/RAG accuracy with high output price.',
    evidenceUrl: 'https://platform.openai.com/docs/models',
  },
  'gpt-5.4-mini': {
    modelId: 'gpt-5.4-mini',
    taskScores: {
      chat: 2,
      classification_extraction: 2,
      summarization: 2,
      code_generation: 2,
      rag_qa: 2,
      agentic_multi_step: 1,
    },
    advantages: [
      '70% lower token rates ($0.75/$4.50) than GPT-5.4 with 400K context',
      'Supports 50% Batch API ($0.375/$2.25) and >=1,024-token prefix caching',
    ],
    tradeOffs: 'Less reliable on long-horizon multi-step agentic planning than Frontier models.',
    evidenceSummary: 'OpenAI mini workhorse tier optimized for high-volume chat, extraction, and scoped coding.',
    evidenceUrl: 'https://platform.openai.com/docs/models',
  },
  'gpt-4.1': {
    modelId: 'gpt-4.1',
    taskScores: {
      chat: 2,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 2,
      rag_qa: 2,
      agentic_multi_step: 2,
    },
    advantages: [
      '1.04M context window and reliable JSON/instruction adherence',
      'Lower output rate ($8/1M) than GPT-5.2/5.4',
    ],
    tradeOffs: 'Deprecated by OpenAI (shutdown Jan 14, 2027); migrate to an active GA model.',
    evidenceSummary: 'OpenAI GPT-4.1 legacy baseline; excluded from target recommendations due to deprecation.',
    evidenceUrl: 'https://platform.openai.com/docs/models',
  },

  'claude-opus-5-5': {
    modelId: 'claude-opus-5-5',
    taskScores: {
      chat: 3,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multi_step: 3,
    },
    advantages: [
      'Top-tier autonomous software engineering and multi-hour agentic reasoning',
      '95% cache read discount ($0.20/1M) with low 512-token prefix threshold',
    ],
    tradeOffs: 'Highest standard token rate ($4.00/$20.00); 1.25x-2x cache write fee on cold prefixes.',
    evidenceSummary: 'Artificial Analysis Index (~59-65 across effort levels) and Claude Models Overview.',
    evidenceUrl: 'https://platform.claude.com/docs/en/about-claude/models/overview',
  },
  'claude-sonnet-5-5': {
    modelId: 'claude-sonnet-5-5',
    taskScores: {
      chat: 3,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multi_step: 2,
    },
    advantages: [
      'Half the cost of Opus 5.5 while preserving frontier coding and RAG fidelity',
      'Low 512-token cache threshold with 95% read discount',
    ],
    tradeOffs: 'Still premium-priced ($2/$10) compared to Flash/Mistral/DeepSeek alternatives.',
    evidenceSummary: 'Anthropic recommended balanced tier for scoped coding, analysis, and RAG.',
    evidenceUrl: 'https://platform.claude.com/docs/en/about-claude/models/overview',
  },
  'claude-haiku-4-5': {
    modelId: 'claude-haiku-4-5',
    taskScores: {
      chat: 2,
      classification_extraction: 2,
      summarization: 2,
      code_generation: 1,
      rag_qa: 2,
      agentic_multi_step: 1,
    },
    advantages: [
      '50% lower token pricing ($1.00/$5.00) than Sonnet 5.5 within Anthropic ecosystem',
      'Supports Message Batches API (50% off: $0.50/$2.50)',
    ],
    tradeOffs: 'Requires >=4,096 tokens for prompt caching; weaker on deep multi-file code synthesis.',
    evidenceSummary: 'Anthropic economical Haiku 4.5 baseline suited for routing, classification, and fast chat.',
    evidenceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },

  'gemini-3.1-pro-preview': {
    modelId: 'gemini-3.1-pro-preview',
    taskScores: {
      chat: 3,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multi_step: 3,
    },
    advantages: [
      '1M context window with strong analytical and code reasoning',
      '50% Batch discount and 90% cached input discount',
    ],
    tradeOffs: 'Preview status (not GA), 2x/1.5x cost jump >200K tokens, plus $4.50/1M/hr cache storage.',
    evidenceSummary: 'Google Gemini Pro preview tier; excluded from default GA downgrade recommendations.',
    evidenceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },
  'gemini-3.5-flash': {
    modelId: 'gemini-3.5-flash',
    taskScores: {
      chat: 2,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 2,
      rag_qa: 2,
      agentic_multi_step: 2,
    },
    advantages: [
      '1.05M unified context window with strong extraction and summarization scores',
      '50% Batch discount ($0.75/$4.50) and 90% cache read discount (>=4,096 tokens)',
    ],
    tradeOffs: 'Thinking tokens bill as output ($9.00/1M), raising costs on reasoning-heavy prompts.',
    evidenceSummary: 'Google Gemini balanced Flash tier with long-context multimodal strength.',
    evidenceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },
  'gemini-3.1-flash-lite': {
    modelId: 'gemini-3.1-flash-lite',
    taskScores: {
      chat: 2,
      classification_extraction: 2,
      summarization: 2,
      code_generation: 1,
      rag_qa: 2,
      agentic_multi_step: 1,
    },
    advantages: [
      'Very low token pricing ($0.25/$1.50) with 1.05M context and 50% Batch discount',
      'Supports context caching ($0.025/1M read) when repeated prefix >=4,096 tokens',
    ],
    tradeOffs: 'Needs >=4,096 tokens to trigger caching; lower ceiling on complex agentic coding.',
    evidenceSummary: 'Google high-frequency Flash-Lite model evaluated for extraction and lightweight chat.',
    evidenceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },

  'mistral-large-4': {
    modelId: 'mistral-large-4',
    taskScores: {
      chat: 3,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multi_step: 3,
    },
    advantages: [
      'Frontier multilingual and coding capability at $0.70/$2.10 with 1M context',
      'Low 64-token cache block threshold ($0.07/1M) plus 50% Batch API',
    ],
    tradeOffs: 'Regional EU/US data residency endpoints carry a +10% surcharge; scores below OpenAI/Anthropic top flagships on FrontierCode (~25-26 vs ~59-65).',
    evidenceSummary: 'Artificial Analysis Index (~25-26) and Mistral Large 4 official model docs.',
    evidenceUrl: 'https://docs.mistral.ai/getting-started/models/',
  },
  'mistral-small-4': {
    modelId: 'mistral-small-4',
    taskScores: {
      chat: 2,
      classification_extraction: 2,
      summarization: 2,
      code_generation: 1,
      rag_qa: 2,
      agentic_multi_step: 1,
    },
    advantages: [
      'Low generalist pricing ($0.15/$0.60) with 50% Batch discount ($0.075/$0.30)',
      '256K context window suited for structured extraction, summarization, and chat',
    ],
    tradeOffs: 'No published prompt caching discount on docs.mistral.ai ("-" / null); limited ceiling on complex codegen and agents.',
    evidenceSummary: 'Mistral efficient generalist tier suited for extraction, summarization, and chat.',
    evidenceUrl: 'https://docs.mistral.ai/infrastructures/inference/pricing/',
  },
  'ministral-3-3b': {
    modelId: 'ministral-3-3b',
    taskScores: {
      chat: 1,
      classification_extraction: 1,
      summarization: 1,
      code_generation: 0,
      rag_qa: 1,
      agentic_multi_step: 0,
    },
    advantages: [
      'Lowest verified output price ($0.10/1M; $0.05/1M batch) in catalogue',
      '256K context window suited for simple classification, routing, and basic Q&A',
    ],
    tradeOffs: '3B parameter capacity is unsuitable for complex code generation or multi-step agents; prompt caching is not published ("-").',
    evidenceSummary: 'Mistral edge-class 3B model; gated out of code_generation and agentic_multi_step.',
    evidenceUrl: 'https://docs.mistral.ai/getting-started/models/',
  },

  'deepseek-v4-pro': {
    modelId: 'deepseek-v4-pro',
    taskScores: {
      chat: 3,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 3,
      rag_qa: 3,
      agentic_multi_step: 3,
    },
    advantages: [
      'Strong reasoning and coding quality at $0.66/$1.98 off-peak with 1M context',
      'Automatic context caching drops cache hits to $0.022/1M off-peak',
    ],
    tradeOffs: 'No Batch API; peak hours (M-F 01-04 & 06-10 UTC) double rates to $1.32/$3.96; no vision.',
    evidenceSummary: 'Artificial Analysis Index (~21-23) and DeepSeek API V4-Pro-0813 docs.',
    evidenceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
  },
  'deepseek-flash': {
    modelId: 'deepseek-flash',
    taskScores: {
      chat: 2,
      classification_extraction: 3,
      summarization: 3,
      code_generation: 2,
      rag_qa: 2,
      agentic_multi_step: 2,
    },
    advantages: [
      'Exceptional price/intelligence ratio ($0.15/$0.60 off-peak) with 1M context',
      'Automatic context caching down to $0.003/1M off-peak (98% input reduction)',
    ],
    tradeOffs: 'No Batch API; peak UTC windows double token rates; external data residency constraints.',
    evidenceSummary: 'Artificial Analysis Index (~29-32 on V4.1-Flash) and DeepSeek official docs.',
    evidenceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
  },

  'qwen/qwen3.8-27b': {
    modelId: 'qwen/qwen3.8-27b',
    taskScores: {
      chat: 2,
      classification_extraction: 2,
      summarization: 2,
      code_generation: 2,
      rag_qa: 2,
      agentic_multi_step: 2,
    },
    advantages: [
      'High-speed Groq LPU serving with vision and tunable reasoning',
      'Supports 50% Groq Batch API ($0.40/$2.00)',
    ],
    tradeOffs: 'Preview-only model (subject to deprecation); no prompt caching; higher output price ($4.00/1M).',
    evidenceSummary: 'Groq Console Preview catalog; excluded from default GA production recommendations.',
    evidenceUrl: 'https://console.groq.com/docs/models',
  },
  'openai/gpt-oss-120b': {
    modelId: 'openai/gpt-oss-120b',
    taskScores: {
      chat: 2,
      classification_extraction: 2,
      summarization: 2,
      code_generation: 2,
      rag_qa: 2,
      agentic_multi_step: 1,
    },
    advantages: [
      '~500 tokens/sec LPU inference speed with 50% Batch API ($0.165/$0.355)',
      'Automatic prefix caching ($0.17/1M) and structured JSON output',
    ],
    tradeOffs: 'Trails closed frontier models on complex multi-step planning; Batch cannot stack with caching.',
    evidenceSummary: 'Groq Production Models catalog & Artificial Analysis open-weight benchmark tracking.',
    evidenceUrl: 'https://console.groq.com/docs/models',
  },
  'openai/gpt-oss-20b': {
    modelId: 'openai/gpt-oss-20b',
    taskScores: {
      chat: 1,
      classification_extraction: 1,
      summarization: 1,
      code_generation: 0,
      rag_qa: 1,
      agentic_multi_step: 0,
    },
    advantages: [
      'MoE open-weight architecture (3.6B active params) at $0.17/$0.36 ($0.085/$0.18 batch)',
      'Automatic prefix caching ($0.09/1M) for high-volume extraction and routing',
    ],
    tradeOffs: '20B parameter capacity not recommended for complex code generation or multi-step agents.',
    evidenceSummary: 'Groq Production Models catalog; gated out of code_generation and agentic_multi_step.',
    evidenceUrl: 'https://console.groq.com/docs/models',
  },
  'llama-3.1-8b-instant': {
    modelId: 'llama-3.1-8b-instant',
    taskScores: {
      chat: 1,
      classification_extraction: 1,
      summarization: 1,
      code_generation: 0,
      rag_qa: 1,
      agentic_multi_step: 0,
    },
    advantages: ['Lightweight 8B open-weight model (131K context) for simple classification and chat'],
    tradeOffs: 'Public self-serve pricing unavailable (Enterprise Contact Sales); excluded from cost ranking.',
    evidenceSummary: 'Groq Production Models catalog (Contact Sales pricing status).',
    evidenceUrl: 'https://console.groq.com/docs/models',
  },
};

export function getCapabilityScore(modelId: string, taskType: keyof ModelBenchmarkProfile['taskScores']): 0 | 1 | 2 | 3 {
  const profile = MODEL_BENCHMARK_PROFILES[modelId];
  return profile ? profile.taskScores[taskType] : 0;
}

export function getRequiredCapabilityScore(
  qualityRequirement: 'must_stay_frontier' | 'good_enough' | 'cheapest_that_works',
): 1 | 2 | 3 {
  switch (qualityRequirement) {
    case 'must_stay_frontier':
      return 3;
    case 'good_enough':
      return 2;
    case 'cheapest_that_works':
      return 1;
  }
}

export function formatQualityTierLabel(score: 0 | 1 | 2 | 3): string {
  switch (score) {
    case 3:
      return 'Frontier';
    case 2:
      return 'Strong Mid-tier';
    case 1:
      return 'Economical';
    default:
      return 'Not recommended';
  }
}
