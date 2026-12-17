import { createApp } from './app.js';
import { BRANDING } from './config/branding.js';
import { getEnv } from './config/env.js';
import { disconnectPrisma } from './prisma/client.js';

const env = getEnv();
const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`${BRANDING.productName} API listening on port ${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
