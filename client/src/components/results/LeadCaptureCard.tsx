import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy, ExternalLink, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import {
  createShareReportApi,
  extractApiError,
  submitLeadApi,
} from '../../services/api';
import type { LeadCaptureResponse, WorkloadLineInput } from '../../types/optimizer';
import { leadFormSchema } from '../../utils/formatters';

type LeadFormValues = z.infer<typeof leadFormSchema>;

export function LeadCaptureCard({
  workloads,
  preferSameProvider,
  enableModelDowngrade = true,
  enableSmartRouting = true,
  enableCommittedCapacity = true,
  existingPublicId,
  onReportCreated,
  notifyPriceDropsDefault,
}: {
  workloads: WorkloadLineInput[];
  preferSameProvider: boolean;
  enableModelDowngrade?: boolean;
  enableSmartRouting?: boolean;
  enableCommittedCapacity?: boolean;
  existingPublicId: string | null;
  onReportCreated: (publicId: string) => void;
  notifyPriceDropsDefault: boolean;
}) {
  const [publicId, setPublicId] = useState<string | null>(existingPublicId);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<LeadCaptureResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      email: '',
      companyName: '',
      role: '',
      monthlySpendBand: 'unknown',
      notifyPriceDrops: notifyPriceDropsDefault,
      website: '',
    },
  });

  useEffect(() => {
    setPublicId(existingPublicId);
    if (!existingPublicId) {
      setResult(null);
      setSubmitError(null);
    }
  }, [existingPublicId]);

  useEffect(() => {
    setValue('notifyPriceDrops', notifyPriceDropsDefault);
  }, [notifyPriceDropsDefault, setValue]);

  async function ensureReportSaved(): Promise<string> {
    if (publicId) {
      return publicId;
    }
    const created = await createShareReportApi({
      workloads,
      preferSameProvider,
      enableModelDowngrade,
      enableSmartRouting,
      enableCommittedCapacity,
    });
    setPublicId(created.report.publicId);
    onReportCreated(created.report.publicId);
    return created.report.publicId;
  }

  async function onSubmit(values: LeadFormValues) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const reportPublicId = await ensureReportSaved();
      const response = await submitLeadApi({
        email: values.email,
        companyName: values.companyName || undefined,
        role: values.role || undefined,
        monthlySpendBand: values.monthlySpendBand,
        reportPublicId,
        notifyPriceDrops: Boolean(values.notifyPriceDrops),
        website: values.website,
      });
      setResult(response);
    } catch (err) {
      setSubmitError(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  const shareUrl = publicId
    ? `${window.location.origin}/report/${publicId}`
    : result?.reportUrl ?? null;

  async function handleCopy() {
    if (!shareUrl) {
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  }

  return (
    <section
      id="save-report"
      aria-labelledby="lead-capture-heading"
      className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1E293B] dark:bg-[#111827] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4 dark:border-[#1E293B]">
        <div>
          <h2 id="lead-capture-heading" className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Save Your Optimization Report
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Receive a permanent snapshot link by email to share with engineering or finance
            stakeholders.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-3 py-1 text-xs font-medium text-[#1E40AF] dark:border-blue-800/70 dark:bg-[#1E3A8A]/35 dark:text-blue-200">
          <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
          Email &amp; company excluded from public URLs
        </span>
      </div>

      {result && shareUrl ? (
        <div className="mt-5 rounded-xl border border-blue-200 bg-[#EFF6FF]/60 p-4 dark:border-blue-800/70 dark:bg-[#1E3A8A]/25 sm:p-5">
          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {result.emailSent
              ? 'Report saved and emailed to your inbox!'
              : 'Report saved — copy your shareable public URL below'}
          </p>
          {result.emailError && (
            <p className="mt-1 text-xs text-[#D97706] dark:text-amber-300">{result.emailError}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Shareable public report URL"
              className="min-w-0 flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-xs text-[#0F172A] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Link' : 'Copy Share Link'}
            </button>
            <Link
              to={`/report/${publicId}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50 dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
            >
              Open Public Report
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
          <div className="hidden" aria-hidden="true">
            <label htmlFor="lead-website">Website</label>
            <input id="lead-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
          </div>

          <div>
            <label htmlFor="lead-email" className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              Email address <span className="text-[#DC2626] dark:text-rose-400">*</span>
            </label>
            <input
              id="lead-email"
              type="email"
              required
              placeholder="alex@company.com"
              {...register('email')}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8]/70 dark:focus:border-blue-500"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#DC2626] dark:text-rose-400">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="lead-company" className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              Company name <span className="font-normal text-[#64748B] dark:text-[#94A3B8]">(optional)</span>
            </label>
            <input
              id="lead-company"
              type="text"
              placeholder="Acme AI"
              {...register('companyName')}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8]/70 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="lead-role" className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              Role <span className="font-normal text-[#64748B] dark:text-[#94A3B8]">(optional)</span>
            </label>
            <input
              id="lead-role"
              type="text"
              placeholder="CTO / Staff Engineer / Founder"
              {...register('role')}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8]/70 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="lead-spend" className="block text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              Monthly spend band <span className="font-normal text-[#64748B] dark:text-[#94A3B8]">(optional)</span>
            </label>
            <select
              id="lead-spend"
              {...register('monthlySpendBand')}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-blue-500"
            >
              <option value="unknown">Prefer not to say</option>
              <option value="under_500">Under $500 / month</option>
              <option value="500_to_2500">$500 – $2,500 / month</option>
              <option value="2500_to_10000">$2,500 – $10,000 / month</option>
              <option value="10000_plus">$10,000+ / month</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-[#0F172A] dark:text-[#F8FAFC]">
              <input
                type="checkbox"
                {...register('notifyPriceDrops')}
                className="h-4 w-4 rounded border-[#E2E8F0] text-[#2563EB] accent-[#2563EB] dark:border-[#334155] dark:bg-[#0B1220]"
              />
              Notify me when provider prices drop for the models in my stack
            </label>
          </div>

          {submitError && (
            <div className="sm:col-span-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-[#DC2626] dark:border-rose-800/60 dark:bg-rose-950/35 dark:text-rose-400">
              {submitError}
            </div>
          )}

          <div className="sm:col-span-2 flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#1E293B] dark:bg-[#0B1220] sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              Privacy guarantee: your email and company name remain private and are never included on
              public <code className="font-mono text-[#0F172A] dark:text-[#F8FAFC]">/report/:id</code> links.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E40AF] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending Report...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email Me This Report
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
