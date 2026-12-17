import '../src/config/env.js';
import { Prisma, PrismaClient } from '@prisma/client';
import { MODEL_CATALOGUE, PRICING_CATALOGUE_VERSION } from '../src/data/modelCatalogue.js';

const prisma = new PrismaClient();

async function main() {
  for (const entry of MODEL_CATALOGUE) {
    await prisma.modelCatalogue.upsert({
      where: { modelId: entry.modelId },
      create: {
        provider: entry.provider,
        modelId: entry.modelId,
        displayName: entry.displayName,
        category: entry.category,
        pricingStatus: entry.pricingStatus,
        currency: entry.currency,
        pricingUnit: entry.pricingUnit,
        contextWindow: entry.contextWindow,
        inputPricePerMillion: entry.inputPricePerMillion,
        outputPricePerMillion: entry.outputPricePerMillion,
        cachedInputPricePerMillion: entry.cachedInputPricePerMillion,
        cacheWrite5mPricePerMillion: entry.cacheWrite5mPricePerMillion,
        cacheWrite1hPricePerMillion: entry.cacheWrite1hPricePerMillion,
        cacheStoragePricePer1MPerHr: entry.cacheStoragePricePer1MPerHour,
        batchInputPricePerMillion: entry.batchInputPricePerMillion,
        batchOutputPricePerMillion: entry.batchOutputPricePerMillion,
        batchCachedInputPricePerM: entry.batchCachedInputPricePerMillion,
        peakInputPricePerMillion: entry.peakInputPricePerMillion,
        peakOutputPricePerMillion: entry.peakOutputPricePerMillion,
        peakCachedInputPricePerM: entry.peakCachedInputPricePerMillion,
        longContextThresholdTokens: entry.longContextThresholdTokens,
        longContextInputMultiplier: entry.longContextInputMultiplier,
        longContextOutputMultiplier: entry.longContextOutputMultiplier,
        supportsCaching: entry.supportsCaching,
        minCacheTokens: entry.minCacheTokens,
        supportsBatch: entry.supportsBatch,
        allowsBatchWithCaching: entry.allowsBatchWithCaching,
        pricingNotes: entry.pricingNotes,
        sourceUrl: entry.sourceUrl,
        docsUrl: entry.docsUrl,
        lastVerifiedAt: new Date(entry.checkedDate),
      },
      update: {
        displayName: entry.displayName,
        category: entry.category,
        pricingStatus: entry.pricingStatus,
        contextWindow: entry.contextWindow,
        inputPricePerMillion: entry.inputPricePerMillion,
        outputPricePerMillion: entry.outputPricePerMillion,
        cachedInputPricePerMillion: entry.cachedInputPricePerMillion,
        cacheWrite5mPricePerMillion: entry.cacheWrite5mPricePerMillion,
        cacheWrite1hPricePerMillion: entry.cacheWrite1hPricePerMillion,
        cacheStoragePricePer1MPerHr: entry.cacheStoragePricePer1MPerHour,
        batchInputPricePerMillion: entry.batchInputPricePerMillion,
        batchOutputPricePerMillion: entry.batchOutputPricePerMillion,
        batchCachedInputPricePerM: entry.batchCachedInputPricePerMillion,
        peakInputPricePerMillion: entry.peakInputPricePerMillion,
        peakOutputPricePerMillion: entry.peakOutputPricePerMillion,
        peakCachedInputPricePerM: entry.peakCachedInputPricePerMillion,
        longContextThresholdTokens: entry.longContextThresholdTokens,
        longContextInputMultiplier: entry.longContextInputMultiplier,
        longContextOutputMultiplier: entry.longContextOutputMultiplier,
        supportsCaching: entry.supportsCaching,
        minCacheTokens: entry.minCacheTokens,
        supportsBatch: entry.supportsBatch,
        allowsBatchWithCaching: entry.allowsBatchWithCaching,
        pricingNotes: entry.pricingNotes,
        sourceUrl: entry.sourceUrl,
        docsUrl: entry.docsUrl,
        lastVerifiedAt: new Date(entry.checkedDate),
      },
    });
  }

  await prisma.pricingSnapshot.upsert({
    where: { versionTag: PRICING_CATALOGUE_VERSION },
    create: {
      versionTag: PRICING_CATALOGUE_VERSION,
      catalogueJson: MODEL_CATALOGUE as unknown as Prisma.InputJsonValue,
    },
    update: {
      catalogueJson: MODEL_CATALOGUE as unknown as Prisma.InputJsonValue,
    },
  });

  console.log(`Seeded ${MODEL_CATALOGUE.length} models and snapshot ${PRICING_CATALOGUE_VERSION}`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
