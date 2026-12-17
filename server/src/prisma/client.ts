import { PrismaClient } from '@prisma/client';
import { getEnv } from '../config/env.js';

let prismaInstance: PrismaClient | null = null;

export function isDatabaseConfigured(): boolean {
  const url = getEnv().DATABASE_URL;
  return Boolean(url && !url.includes('username:password@ep-example'));
}

export function getPrisma(): PrismaClient | null {
  if (!isDatabaseConfigured()) {
    return null;
  }
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      log: getEnv().NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
  }
  return prismaInstance;
}

export async function disconnectPrisma(): Promise<void> {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = null;
  }
}
