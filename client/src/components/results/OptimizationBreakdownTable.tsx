import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { OptimizationStageDetail } from '../../types/optimizer';
import { formatUsdDetailed, isSubCentNonZero } from '../../utils/formatters';

function getStageShortLabel(stage: OptimizationStageDetail, index: number): string {
  const baseNames = [
    'Baseline Spend',
    'Model Downgrade',
    'Prompt Caching',
    'Batch Processing',
    'Smart Routing',
    'Committed Capacity',
  ];
  return stage.stageName.replace(/\*$/, '') || baseNames[index] || stage.stageName;
}

export function OptimizationBreakdownTable({
  stages,
  committedCapacityDisclaimer,
}: {
  stages: OptimizationStageDetail[];
  committedCapacityDisclaimer?: string;
}) {
  const [notesOpen, setNotesOpen] = useState(false);

  if (!stages || stages.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
        <table className="w-full min-w-[780px] table-auto border-collapse text-left text-sm">
          <thead className="border-b-2 border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B1220] dark:text-[#E2E8F0]">
            <tr>
              <th scope="col" className="w-12 px-4 py-3 text-center whitespace-nowrap">
                #
              </th>
              <th scope="col" className="min-w-[160px] px-4 py-3 whitespace-nowrap">
                Optimization Stage
              </th>
              <th scope="col" className="min-w-[115px] px-4 py-3 text-right whitespace-nowrap">
                Previous Cost
              </th>
              <th scope="col" className="min-w-[210px] px-4 py-3">
                Applied Change
              </th>
              <th scope="col" className="min-w-[160px] px-4 py-3">
                Eligible Portion
              </th>
              <th scope="col" className="min-w-[115px] px-4 py-3 text-right whitespace-nowrap">
                Savings
              </th>
              <th scope="col" className="min-w-[125px] px-4 py-3 text-right whitespace-nowrap">
                Remaining Cost
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bg-white text-sm dark:divide-[#1E293B] dark:bg-[#111827]">
            {stages.map((stage, idx) => {
              const hasSaving = stage.savings > 0;
              const isCommitted = stage.stageName.toLowerCase().includes('committed');
              return (
                <tr key={stage.stageName} className="transition hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60">
                  <td className="px-4 py-3.5 text-center align-top font-mono text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3.5 align-top font-semibold whitespace-nowrap text-[#0F172A] dark:text-[#F8FAFC]">
                    <span>{getStageShortLabel(stage, idx)}</span>
                    {isCommitted && (
                      <span className="mt-0.5 block text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">
                        Assumed 20% discount
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top whitespace-nowrap font-mono text-xs text-[#64748B] tabular-nums dark:text-[#94A3B8] sm:text-sm">
                    {stage.previousCost !== null ? formatUsdDetailed(stage.previousCost) : '—'}
                  </td>
                  <td className="px-4 py-3.5 align-top text-xs leading-relaxed text-[#0F172A] dark:text-[#E2E8F0] sm:text-sm">
                    {stage.appliedOptimization}
                  </td>
                  <td className="px-4 py-3.5 align-top text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-sm">
                    {stage.eligiblePortion}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top whitespace-nowrap tabular-nums">
                    {hasSaving ? (
                      <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-semibold text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-400 sm:text-sm">
                        -{formatUsdDetailed(stage.savings)}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8] sm:text-sm">$0.00</span>
                    )}
                    {isSubCentNonZero(stage.savings) && (
                      <span className="mt-0.5 block text-[11px] font-medium text-[#16A34A] dark:text-emerald-400">
                        Below $0.01
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top font-mono text-xs font-semibold whitespace-nowrap text-[#0F172A] tabular-nums dark:text-[#F8FAFC] sm:text-sm">
                    {formatUsdDetailed(stage.newCost)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Expandable step-by-step calculation notes */}
      <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 dark:border-[#1E293B] dark:bg-[#0B1220]">
        <button
          type="button"
          onClick={() => setNotesOpen((prev) => !prev)}
          aria-expanded={notesOpen}
          className="flex w-full items-center justify-between text-left text-xs font-semibold text-[#2563EB] hover:text-[#1E40AF] dark:text-blue-400 dark:hover:text-blue-300"
        >
          <span>
            {notesOpen
              ? 'Hide step-by-step calculation notes'
              : 'View step-by-step calculation notes & reasons'}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ${notesOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {notesOpen && (
          <div className="mt-3 space-y-2 border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B] dark:border-[#1E293B] dark:text-[#94A3B8]">
            {stages.map((stage, idx) => (
              <p key={stage.stageName} className="leading-relaxed">
                <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                  {idx + 1}. {getStageShortLabel(stage, idx)}:
                </strong>{' '}
                {stage.note}
              </p>
            ))}
            {committedCapacityDisclaimer && (
              <p className="pt-1 text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                Note: {committedCapacityDisclaimer}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
