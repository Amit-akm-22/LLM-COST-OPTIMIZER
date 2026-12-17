import {
  CATALOGUE_METADATA,
  MODEL_CATALOGUE,
} from '../../data/modelCatalogue.js';
import { MODEL_BENCHMARK_PROFILES } from '../../data/benchmarkTiers.js';
import { PROVIDERS, type ProviderName } from '../../types/domain.js';

export function listModels(provider?: ProviderName) {
  const filtered = provider
    ? MODEL_CATALOGUE.filter((entry) => entry.provider === provider)
    : MODEL_CATALOGUE;

  return {
    meta: CATALOGUE_METADATA,
    models: filtered.map((model) => ({
      ...model,
      benchmarkProfile: MODEL_BENCHMARK_PROFILES[model.modelId] ?? null,
    })),
  };
}

export function listProvidersSummary() {
  return {
    meta: CATALOGUE_METADATA,
    providers: PROVIDERS.map((provider) => {
      const models = MODEL_CATALOGUE.filter((entry) => entry.provider === provider);
      return {
        provider,
        totalModels: models.length,
        pricedModels: models.filter((m) => m.inputPricePerMillion !== null).length,
        models: models.map((m) => ({
          modelId: m.modelId,
          displayName: m.displayName,
          category: m.category,
          pricingStatus: m.pricingStatus,
          inputPricePerMillion: m.inputPricePerMillion,
          outputPricePerMillion: m.outputPricePerMillion,
          cachedInputPricePerMillion: m.cachedInputPricePerMillion,
        })),
      };
    }),
  };
}
