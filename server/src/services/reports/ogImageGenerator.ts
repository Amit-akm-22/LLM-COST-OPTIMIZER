import { BRANDING } from '../../config/branding.js';
import type { PublicReportDto } from './publicSanitizer.js';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatUsd(amount: number | null): string {
  if (amount === null) {
    return 'Custom';
  }
  if (amount > 1e-12 && amount < 0.01) {
    return `$${amount.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')}`;
  }
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Generates a dynamic 1200x630 Open Graph SVG card containing only non-PII summary metrics.
 */
export function generateOgImageSvg(report: PublicReportDto): string {
  const monthlySavings = formatUsd(report.totals.monthlySavings);
  const currentCost = formatUsd(report.totals.currentMonthlyCost);
  const optimizedCost = formatUsd(report.totals.optimizedMonthlyCost);
  const pct = `${report.totals.percentageReduction.toFixed(1)}%`;
  const headline =
    report.totals.monthlySavings >= 50
      ? `Potential ${pct} reduction in monthly LLM API spend`
      : 'Verified deterministic LLM cost audit';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F8FAFC"/>
      <stop offset="100%" stop-color="#EFF6FF"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="48" y="48" width="1104" height="534" rx="24" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
  <rect x="88" y="88" width="44" height="44" rx="12" fill="#2563EB"/>
  <path d="M104 110h12M110 100v20" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
  <text x="148" y="117" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="700" fill="#0F172A">${escapeXml(BRANDING.productName)} — ${escapeXml(BRANDING.tagline)}</text>
  <text x="88" y="196" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="700" fill="#0F172A">${escapeXml(headline)}</text>
  <rect x="88" y="246" width="320" height="190" rx="16" fill="#F0FDF4" stroke="#BBF7D0" stroke-width="2"/>
  <text x="116" y="290" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="600" fill="#166534">MONTHLY SAVINGS</text>
  <text x="116" y="362" font-family="Inter, Arial, sans-serif" font-size="56" font-weight="700" fill="#16A34A">${escapeXml(monthlySavings)}</text>
  <text x="116" y="405" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="500" fill="#15803D">${escapeXml(pct)} reduction</text>

  <rect x="436" y="246" width="320" height="190" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="2"/>
  <text x="464" y="290" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="600" fill="#64748B">CURRENT MONTHLY</text>
  <text x="464" y="362" font-family="Inter, Arial, sans-serif" font-size="50" font-weight="700" fill="#0F172A">${escapeXml(currentCost)}</text>
  <text x="464" y="405" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="500" fill="#64748B">${report.workloads.length} workload(s) analyzed</text>

  <rect x="784" y="246" width="328" height="190" rx="16" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="2"/>
  <text x="812" y="290" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="600" fill="#1D4ED8">OPTIMIZED MONTHLY</text>
  <text x="812" y="362" font-family="Inter, Arial, sans-serif" font-size="50" font-weight="700" fill="#2563EB">${escapeXml(optimizedCost)}</text>
  <text x="812" y="405" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="500" fill="#1E40AF">Deterministic USD pricing</text>

  <text x="88" y="528" font-family="Inter, Arial, sans-serif" font-size="18" fill="#64748B">Verified pricing snapshot ${escapeXml(report.verifiedDate)} • Privacy-safe public summary</text>
</svg>`;
}
