import express from 'express';
import { BRANDING } from './config/branding.js';
import type { ControllerDeps } from './controllers/apiControllers.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import {
  apiGeneralLimiter,
  buildCorsMiddleware,
  buildHelmetMiddleware,
} from './middleware/security.js';
import { createApiRouter } from './routes/apiRoutes.js';

export function createApp(deps: ControllerDeps = {}) {
  const app = express();

  // Trust Render / reverse proxy X-Forwarded-For for accurate per-IP rate limiting
  app.set('trust proxy', 1);

  app.use(buildHelmetMiddleware());
  app.use(buildCorsMiddleware());
  app.use(express.json({ limit: '100kb' }));
  app.get('/', (_req, res) => {
    res.json({
      service: `${BRANDING.productName} API`,
      status: 'ok',
      health: '/api/health',
      models: '/api/models',
    });
  });
  app.use('/api', apiGeneralLimiter, createApiRouter(deps));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
