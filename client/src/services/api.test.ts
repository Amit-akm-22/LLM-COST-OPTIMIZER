import { describe, expect, it } from 'vitest';
import {
  assertJsonPayload,
  buildNonJsonApiErrorMessage,
  parseModelsPayload,
} from './api';

describe('API response JSON & model payload guards', () => {
  it('rejects HTML SPA rewrite strings instead of letting models become undefined', () => {
    const htmlFallback = '<!doctype html><html><body><div id="root"></div></body></html>';

    expect(() => assertJsonPayload(htmlFallback, '/api', true)).toThrow(
      buildNonJsonApiErrorMessage('/api', true),
    );
    expect(() => parseModelsPayload(htmlFallback, '/api', true)).toThrow(
      /VITE_API_BASE_URL/,
    );
  });

  it('rejects malformed payloads lacking a models array or meta object', () => {
    expect(() => parseModelsPayload({ meta: {} }, '/api', false)).toThrow(
      /unexpected non-JSON response/i,
    );
    expect(() => parseModelsPayload({ models: [] }, '/api', false)).toThrow(
      /unexpected non-JSON response/i,
    );

    const parsed = parseModelsPayload({
      meta: { totalEntries: 1 },
      models: [{ modelId: 'gpt-5.4' }],
    });
    expect(parsed.models).toHaveLength(1);
    expect(parsed.meta).toEqual({ totalEntries: 1 });
  });
});
