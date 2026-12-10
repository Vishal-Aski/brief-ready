'use client';

import { Loader2, ShieldCheck } from 'lucide-react';

export function LoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-bold text-slate-900">
        Auditing Request &amp; Verifying Evidence
      </h2>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
        Running Stage 1 structured requirement extraction followed by Stage 2
        deterministic substring verification against your original message.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2 text-[11px] font-medium text-slate-500">
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
          <ShieldCheck className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
          Exact quote verification
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
          Vague-term detection
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
          Question priority ranking
        </span>
      </div>
    </div>
  );
}
