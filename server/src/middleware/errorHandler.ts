import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { getEnv } from '../config/env.js';
import { AiIntakeError } from '../services/ai/intakeExtractor.js';

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({
    error: 'API route not found',
  });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof AiIntakeError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      manualFallbackAvailable: true,
    });
    return;
  }

  if (err instanceof Error && err.message.startsWith('CORS origin blocked')) {
    res.status(403).json({
      error: 'Origin not permitted by CORS policy',
    });
    return;
  }

  const isDev = getEnv().NODE_ENV === 'development';
  const message =
    isDev && err instanceof Error ? err.message : 'An unexpected server error occurred.';

  res.status(500).json({ error: message });
}
