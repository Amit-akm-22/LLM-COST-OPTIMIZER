import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createMemoryBudgetStore } from '../src/services/ai/dailyBudgetGuard.js';
import { MemoryReportRepository } from '../src/services/reports/reportService.js';
import { analyzeRequestSchema } from '../src/validators/schemas.js';

function createTestApp() {
  const reportRepo = new MemoryReportRepository();
  const budgetStore = createMemoryBudgetStore();
  return createApp({ reportRepo, budgetStore });
}

const VALID_WORKLOAD = {
  id: 'wl-api-1',
  label: 'Support Chatbot',
  provider: 'OpenAI',
  modelId: 'gpt-5.4',
  requestsPerMonth: 40_000,
  avgInputTokens: 2_500,
  avgOutputTokens: 500,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixShare: 50,
  batchableShare: 0,
};

describe('API Validation, Public Report Privacy, and Lead Capture', () => {
  it('rejects negative values, invalid percentages, missing/unknown model IDs, and provider mismatches', async () => {
    const app = createTestApp();

    const negRes = await request(app)
      .post('/api/optimizer/analyze')
      .send({ workloads: [{ ...VALID_WORKLOAD, requestsPerMonth: -10 }] });
    expect(negRes.status).toBe(400);

    const pctRes = await request(app)
      .post('/api/optimizer/analyze')
      .send({ workloads: [{ ...VALID_WORKLOAD, repeatedPrefixShare: 140 }] });
    expect(pctRes.status).toBe(400);

    const unknownModelRes = await request(app)
      .post('/api/optimizer/analyze')
      .send({ workloads: [{ ...VALID_WORKLOAD, modelId: 'gpt-99-fake' }] });
    expect(unknownModelRes.status).toBe(400);

    const mismatchRes = await request(app)
      .post('/api/optimizer/analyze')
      .send({ workloads: [{ ...VALID_WORKLOAD, provider: 'Anthropic', modelId: 'gpt-5.4' }] });
    expect(mismatchRes.status).toBe(400);

    const infiniteParsed = analyzeRequestSchema.safeParse({
      workloads: [{ ...VALID_WORKLOAD, avgInputTokens: Number.POSITIVE_INFINITY }],
    });
    expect(infiniteParsed.success).toBe(false);

    const nanParsed = analyzeRequestSchema.safeParse({
      workloads: [{ ...VALID_WORKLOAD, requestsPerMonth: Number.NaN }],
    });
    expect(nanParsed.success).toBe(false);

    const tooLongIntake = await request(app)
      .post('/api/intake/parse')
      .send({ description: 'x'.repeat(2505) });
    expect(tooLongIntake.status).toBe(400);
  });

  it('protects private lead information on public report endpoints and generates OG SVG', async () => {
    const app = createTestApp();

    const createRes = await request(app)
      .post('/api/reports')
      .send({ workloads: [VALID_WORKLOAD], preferSameProvider: false });
    expect(createRes.status).toBe(201);

    const publicId: string = createRes.body.report.publicId;
    expect(publicId.length).toBeGreaterThanOrEqual(16);

    // Submit lead attached to this public report
    const leadRes = await request(app).post('/api/leads').send({
      email: 'secret-founder@acme-stealth.io',
      companyName: 'Acme Stealth Corp',
      role: 'CTO',
      monthlySpendBand: '2500_to_10000',
      reportPublicId: publicId,
      notifyPriceDrops: true,
    });
    expect(leadRes.status).toBe(201);
    // Even without RESEND_API_KEY configured, report URL is preserved cleanly
    expect(leadRes.body.reportUrl).toContain(`/report/${publicId}`);
    expect(leadRes.body.emailSent).toBe(false);

    // Duplicate lead submission for same email + report does not create duplicate record
    const dupRes = await request(app).post('/api/leads').send({
      email: 'secret-founder@acme-stealth.io',
      companyName: 'Acme Stealth Corp',
      reportPublicId: publicId,
    });
    expect(dupRes.status).toBe(200);
    expect(dupRes.body.duplicateSkipped).toBe(true);

    // Fetch public report and verify ZERO PII leakage
    const publicRes = await request(app).get(`/api/reports/${publicId}`);
    expect(publicRes.status).toBe(200);
    const serialized = JSON.stringify(publicRes.body);
    expect(serialized).not.toContain('secret-founder@acme-stealth.io');
    expect(serialized).not.toContain('Acme Stealth Corp');
    expect(serialized).not.toContain('ipHash');

    // Fetch dynamic OG SVG image (image/* puts binary Buffer in res.body in Supertest)
    const ogRes = await request(app).get(`/api/reports/${publicId}/og.svg`);
    expect(ogRes.status).toBe(200);
    expect(ogRes.headers['content-type']).toContain('image/svg+xml');
    const svgText = ogRes.text ?? Buffer.from(ogRes.body).toString('utf8');
    expect(svgText).toContain('TokenPilot');
    expect(svgText).not.toContain('secret-founder@acme-stealth.io');
    expect(svgText).not.toContain('Acme Stealth Corp');

    // Fetch crawler share HTML page and verify Open Graph & Twitter metadata
    const shareRes = await request(app).get(`/api/reports/${publicId}/share`);
    expect(shareRes.status).toBe(200);
    expect(shareRes.text).toContain('og:title');
    expect(shareRes.text).toContain('twitter:card');
    expect(shareRes.text).toContain(`/api/reports/${publicId}/og.svg`);
    expect(shareRes.text).not.toContain('secret-founder@acme-stealth.io');
  });

  it('rejects invalid lead emails and honeypot spam submissions', async () => {
    const app = createTestApp();

    const invalidEmail = await request(app).post('/api/leads').send({
      email: 'not-an-email',
    });
    expect(invalidEmail.status).toBe(400);

    const spamBot = await request(app).post('/api/leads').send({
      email: 'bot@example.com',
      website: 'https://spam-link.example',
    });
    expect(spamBot.status).toBe(400);
  });

  it('persists optimization toggle flags accurately when creating shareable reports', async () => {
    const app = createTestApp();
    const createDisabledRes = await request(app)
      .post('/api/reports')
      .send({
        workloads: [
          {
            ...VALID_WORKLOAD,
            modelId: 'gpt-4.1',
            requestsPerMonth: 10_000,
            avgInputTokens: 1_500,
            avgOutputTokens: 500,
            repeatedPrefixShare: 0,
            batchableShare: 0,
          },
        ],
        preferSameProvider: false,
        enableModelDowngrade: false,
        enableSmartRouting: false,
        enableCommittedCapacity: false,
      });

    expect(createDisabledRes.status).toBe(201);
    expect(createDisabledRes.body.report.totals.currentMonthlyCost).toBeCloseTo(70.0, 6);
    expect(createDisabledRes.body.report.totals.optimizedMonthlyCost).toBeCloseTo(70.0, 6);
    expect(createDisabledRes.body.report.totals.monthlySavings).toBe(0);
    expect(createDisabledRes.body.report.enableCommittedCapacity).toBe(false);
    expect(createDisabledRes.body.report.enableSmartRouting).toBe(false);
    expect(createDisabledRes.body.report.enableModelDowngrade).toBe(false);
  });
});
