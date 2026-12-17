import { describe, expect, it } from 'vitest';
import {
  formatCompactTokens,
  formatTokenRateUsd,
  formatUsd,
  formatUsdDetailed,
  isSubCentNonZero,
  leadFormSchema,
  roundsToZeroAtTwoDecimals,
  workloadLineClientSchema,
} from './formatters';

describe('Client formatters and Zod schemas', () => {
  it('formats USD values, token rates, and compact tokens safely', () => {
    expect(formatUsd(550)).toBe('$550.00');
    expect(formatUsd(1234.56)).toBe('$1,234.56');
    expect(formatUsd(null)).toBe('Unavailable');
    expect(formatUsdDetailed(0.0075)).toBe('$0.0075');
    expect(formatUsdDetailed(0.0009375)).toBe('$0.000938');
    expect(formatUsdDetailed(0)).toBe('$0.00');
    expect(isSubCentNonZero(0.0009375)).toBe(true);
    expect(roundsToZeroAtTwoDecimals(0.0009375)).toBe(true);
    expect(roundsToZeroAtTwoDecimals(0.0075)).toBe(false);
    expect(formatTokenRateUsd(0.003)).toBe('$0.0030');
    expect(formatTokenRateUsd(null)).toBe('N/A');
    expect(formatCompactTokens(120_000_000)).toBe('120.00M');
  });

  it('validates workload lines and lead forms with Zod', () => {
    const valid = workloadLineClientSchema.safeParse({
      id: 'wl-1',
      label: 'Support Bot',
      provider: 'OpenAI',
      modelId: 'gpt-5.4',
      requestsPerMonth: 40_000,
      avgInputTokens: 2_500,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 40,
      batchableShare: 0,
    });
    expect(valid.success).toBe(true);

    const badLead = leadFormSchema.safeParse({ email: 'bad' });
    expect(badLead.success).toBe(false);
  });
});
