import cors from 'cors';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { getAllowedOrigins, getEnv } from '../config/env.js';

export function buildHelmetMiddleware() {
  return helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  });
}

export function buildCorsMiddleware() {
  const allowedOrigins = new Set([
    ...getAllowedOrigins(),
    getEnv().PUBLIC_APP_URL.trim().replace(/\/+$/, ''),
  ]);
  const isNonProd = getEnv().NODE_ENV !== 'production';
  return cors({
    origin(origin, callback) {
      const normalizedOrigin = origin?.trim().replace(/\/+$/, '');
      // Allow same-origin / server-to-server / curl without Origin header
      if (!normalizedOrigin || allowedOrigins.has(normalizedOrigin)) {
        callback(null, true);
        return;
      }
      // In local development/testing, permit Vite fallback ports (e.g. 5174, 5175)
      if (isNonProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS origin blocked: ${origin}`));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
    maxAge: 86_400,
  });
}

export const apiGeneralLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please try again in a few minutes.' },
});

export const aiIntakeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error:
      'AI intake request limit reached for your IP. You can continue immediately using manual workload entry.',
  },
});

export const leadCaptureLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this IP. Please wait before submitting again.' },
});
