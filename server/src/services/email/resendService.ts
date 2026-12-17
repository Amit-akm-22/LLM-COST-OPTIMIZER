import { Resend } from 'resend';
import { BRANDING } from '../../config/branding.js';
import { getEnv } from '../../config/env.js';

export interface EmailSendResult {
  sent: boolean;
  error: string | null;
}

export async function sendReportEmail(params: {
  toEmail: string;
  reportUrl: string;
  monthlySavings: number;
  percentageReduction: number;
}): Promise<EmailSendResult> {
  const env = getEnv();
  const apiKey = env.RESEND_API_KEY;

  if (!apiKey || apiKey.startsWith('re_replace')) {
    return {
      sent: false,
      error:
        'Transactional email service is not configured yet (RESEND_API_KEY missing). Your report was saved—copy your unique link below.',
    };
  }

  try {
    const resend = new Resend(apiKey);
    const formattedSavings = `$${params.monthlySavings.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    const { error } = await resend.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: [params.toEmail],
      subject: `Your ${BRANDING.productName} LLM Optimization Report (${formattedSavings}/mo potential savings)`,
      html: `
        <div style="font-family: Inter, Arial, sans-serif; color: #0F172A; max-width: 560px; margin: 0 auto; padding: 24px;">
          <h2 style="color: #2563EB; margin-bottom: 8px;">${BRANDING.productName} — ${BRANDING.tagline}</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            Your deterministic LLM cost optimization report is ready. Based on your workload mix, we identified
            <strong>${formattedSavings}/month</strong> (${params.percentageReduction.toFixed(1)}%) in potential savings.
          </p>
          <p style="margin: 24px 0;">
            <a href="${params.reportUrl}" style="background-color: #2563EB; color: #FFFFFF; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              View Shareable Report
            </a>
          </p>
          <p style="font-size: 13px; color: #64748B;">
            Direct URL: <a href="${params.reportUrl}">${params.reportUrl}</a><br/>
            Public reports exclude your email, company name, and contact details.
          </p>
        </div>
      `,
    });

    if (error) {
      return {
        sent: false,
        error: `Email could not be delivered (${error.message}). Your report is saved—please copy the shareable link below.`,
      };
    }

    return { sent: true, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown email error';
    return {
      sent: false,
      error: `Email service temporarily unavailable (${message}). Your report is saved—copy the report link directly.`,
    };
  }
}
