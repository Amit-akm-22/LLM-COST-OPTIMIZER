import { type NextFunction, type Request, type Response, Router } from 'express';
import { type ControllerDeps, createControllers } from '../controllers/apiControllers.js';
import { aiIntakeLimiter, leadCaptureLimiter } from '../middleware/security.js';

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function createApiRouter(deps: ControllerDeps = {}) {
  const router = Router();
  const ctrl = createControllers(deps);

  router.get('/health', asyncHandler(ctrl.health));
  router.get('/models', asyncHandler(ctrl.getModels));
  router.get('/models/providers', asyncHandler(ctrl.getProviders));

  router.get('/intake/budget', asyncHandler(ctrl.getAiBudget));
  router.post('/intake/parse', aiIntakeLimiter, asyncHandler(ctrl.parseIntake));

  router.post('/optimizer/analyze', asyncHandler(ctrl.analyze));

  router.post('/reports', asyncHandler(ctrl.createReport));
  router.get('/reports/:publicId', asyncHandler(ctrl.getPublicReport));
  router.get('/reports/:publicId/og.svg', asyncHandler(ctrl.getReportOgImage));
  router.get('/reports/:publicId/share', asyncHandler(ctrl.getReportShareMetaPage));

  router.post('/leads', leadCaptureLimiter, asyncHandler(ctrl.createLead));

  return router;
}
