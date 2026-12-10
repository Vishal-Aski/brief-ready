'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { VerificationWarning } from '@/lib/types';

interface VerificationWarningProps {
  warnings: VerificationWarning[];
}

export function VerificationWarningBanner({
  warnings,
}: VerificationWarningProps) {
  const [expanded, setExpanded] = useState(true);

  if (warnings.length === 0) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <span>
            <strong>Deterministic Evidence Verification Passed:</strong> Every
            Confirmed and Unclear quotation matched an exact verbatim substring
            in the original request.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Evidence verification warnings"
      className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            {warnings.length} unverified claim{warnings.length === 1 ? '' : 's'}{' '}
            withheld by anti-hallucination verification
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
        >
          <span>{expanded ? 'Hide Details' : 'Review Withheld Claims'}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      <p className="mt-1.5 text-[11px] leading-relaxed text-amber-900">
        BriefReady never promotes unverified quotations into Confirmed or
        Unclear scope. Inspect rejected items below:
      </p>

      {expanded && (
        <ul className="mt-2.5 space-y-2">
          {warnings.map((warning) => (
            <li
              key={warning.warningId}
              className="rounded-lg border border-amber-200 bg-white p-2.5 text-[11px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="font-semibold text-slate-900">
                  {warning.itemId} · Attempted status: {warning.attemptedStatus}
                </span>
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-900">
                  {warning.reason}
                </span>
              </div>
              <p className="mt-1 text-slate-700">{warning.statement}</p>
              {warning.attemptedQuote !== null && (
                <p className="mt-1 font-mono text-[10px] text-red-700">
                  Rejected quote: &ldquo;{warning.attemptedQuote}&rdquo;
                </p>
              )}
              <p className="mt-1 text-slate-500">{warning.explanation}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
