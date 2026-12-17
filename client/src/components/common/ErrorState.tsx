import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

export function ErrorState({
  title,
  message,
  onRetry,
  action,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-amber-200 bg-amber-50/80 p-5 text-[#0F172A] dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-[#F8FAFC]"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706] dark:text-amber-400"
          aria-hidden="true"
        />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#64748B] dark:text-[#CBD5E1]">
            {message}
          </p>
          {(onRetry || action) && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Try again
                </button>
              )}
              {action}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
