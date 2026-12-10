'use client';

import { AlertOctagon, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  code?: string;
  onRetry: () => void;
}

export function ErrorState({
  title = 'Unable to Complete Analysis',
  message,
  code,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50/70 p-6 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
          <AlertOctagon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold text-red-950">{title}</h2>
            {code && (
              <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-800">
                {code}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-red-900">
            {message}
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry Analysis</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
