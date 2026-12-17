import type { Request, Response } from 'express';
import { BRANDING } from '../config/branding.js';
import { getEnv } from '../config/env.js';
import { getPrisma, isDatabaseConfigured } from '../prisma/client.js';
import { type BudgetStore, getDailyBudgetStatus } from '../services/ai/dailyBudgetGuard.js';
import { type GroqClientLike, parsePlainEnglishWorkload } from '../services/ai/intakeExtractor.js';
import { analyzeWorkloads } from '../services/optimizer/costEngine.js';
import { listModels, listProvidersSummary } from '../services/pricing/catalogueService.js';
import { generateOgImageSvg } from '../services/reports/ogImageGenerator.js';
import {
  createAndSaveReport,
  findPublicReport,
  type ReportRepository,
  submitLeadCapture,
} from '../services/reports/reportService.js';
import {
  analyzeRequestSchema,
  createLeadSchema,
  createReportSchema,
  intakeParseRequestSchema,
  providerSchema,
} from '../validators/schemas.js';

export interface ControllerDeps {
  reportRepo?: ReportRepository;
  budgetStore?: BudgetStore;
  groqClient?: GroqClientLike;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createControllers(deps: ControllerDeps = {}) {
  return {
    async health(_req: Request, res: Response) {
      let dbStatus: 'connected' | 'unconfigured' | 'error' = 'unconfigured';
      const prisma = getPrisma();
      if (prisma && isDatabaseConfigured()) {
        try {
          await prisma.$queryRaw`SELECT 1`;
          dbStatus = 'connected';
        } catch {
          dbStatus = 'error';
        }
      }

      const budget = await getDailyBudgetStatus(deps.budgetStore);

      res.json({
        status: 'ok',
        product: BRANDING.productName,
        timestamp: new Date().toISOString(),
        database: dbStatus,
        aiEnabled: Boolean(
          getEnv().GROQ_API_KEY && !getEnv().GROQ_API_KEY?.startsWith('gsk_replace'),
        ),
        aiDailyBudget: budget,
      });
    },

    getModels(req: Request, res: Response) {
      const providerQuery = req.query.provider;
      if (typeof providerQuery === 'string' && providerQuery.length > 0) {
        const provider = providerSchema.parse(providerQuery);
        res.json(listModels(provider));
        return;
      }
      res.json(listModels());
    },

    getProviders(_req: Request, res: Response) {
      res.json(listProvidersSummary());
    },

    async getAiBudget(_req: Request, res: Response) {
      const status = await getDailyBudgetStatus(deps.budgetStore);
      res.json(status);
    },

    async parseIntake(req: Request, res: Response) {
      const { description } = intakeParseRequestSchema.parse(req.body);
      const parsed = await parsePlainEnglishWorkload(description, {
        groqClient: deps.groqClient,
        budgetStore: deps.budgetStore,
      });
      res.json(parsed);
    },

    analyze(req: Request, res: Response) {
      const {
        workloads,
        preferSameProvider,
        enableModelDowngrade,
        enableSmartRouting,
        enableCommittedCapacity,
      } = analyzeRequestSchema.parse(req.body);
      const analysis = analyzeWorkloads(workloads, {
        preferSameProvider,
        enableModelDowngrade,
        enableSmartRouting,
        enableCommittedCapacity,
      });
      res.json(analysis);
    },

    async createReport(req: Request, res: Response) {
      const payload = createReportSchema.parse(req.body);
      const report = await createAndSaveReport(payload, deps.reportRepo);
      const baseUrl = getEnv().PUBLIC_APP_URL.replace(/\/$/, '');
      res.status(201).json({
        report,
        shareUrl: `${baseUrl}/report/${report.publicId}`,
      });
    },

    async getPublicReport(req: Request, res: Response) {
      const publicId = String(req.params.publicId || '').trim();
      if (!publicId) {
        res.status(400).json({ error: 'Report ID is required' });
        return;
      }
      const report = await findPublicReport(publicId, deps.reportRepo);
      if (!report) {
        res.status(404).json({ error: 'Optimization report not found.' });
        return;
      }
      res.json(report);
    },

    async getReportOgImage(req: Request, res: Response) {
      const publicId = String(req.params.publicId || '').trim();
      const report = await findPublicReport(publicId, deps.reportRepo);
      if (!report) {
        res.status(404).send('Report not found');
        return;
      }
      const svg = generateOgImageSvg(report);
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(svg);
    },

    async getReportShareMetaPage(req: Request, res: Response) {
      const publicId = String(req.params.publicId || '').trim();
      const report = await findPublicReport(publicId, deps.reportRepo);
      const appUrl = getEnv().PUBLIC_APP_URL.replace(/\/$/, '');
      const targetUrl = `${appUrl}/report/${encodeURIComponent(publicId)}`;

      if (!report) {
        res.status(404).send('Report not found');
        return;
      }

      const savingsLabel = `$${report.totals.monthlySavings.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}/mo`;
      const title = `${BRANDING.productName} Report — ${savingsLabel} (${report.totals.percentageReduction.toFixed(1)}%) potential LLM savings`;
      const description = `Deterministic LLM API cost analysis across ${report.workloads.length} workload(s).`;
      const apiBase = `${req.protocol}://${req.get('host')}`;
      const ogImageUrl = `${apiBase}/api/reports/${encodeURIComponent(publicId)}/og.svg`;

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
  <meta property="og:url" content="${escapeHtml(targetUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
  <meta http-equiv="refresh" content="0;url=${escapeHtml(targetUrl)}" />
</head>
<body>
  <p>Redirecting to <a href="${escapeHtml(targetUrl)}">${escapeHtml(title)}</a>...</p>
</body>
</html>`);
    },

    async createLead(req: Request, res: Response) {
      const parsed = createLeadSchema.parse(req.body);
      const result = await submitLeadCapture(
        {
          email: parsed.email,
          companyName: parsed.companyName || undefined,
          role: parsed.role || undefined,
          monthlySpendBand: parsed.monthlySpendBand,
          reportPublicId: parsed.reportPublicId,
          notifyPriceDrops: parsed.notifyPriceDrops,
          ip: req.ip,
        },
        deps.reportRepo,
      );
      res.status(result.duplicateSkipped ? 200 : 201).json(result);
    },
  };
}
