import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/layout/PageShell';

export function NotFoundPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
        <p className="font-mono text-sm font-semibold text-[#2563EB] dark:text-blue-400">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
          The page or report link you requested does not exist.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Overview
          </Link>
          <Link
            to="/optimize"
            className="inline-flex min-h-[42px] items-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            Open Optimizer
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
