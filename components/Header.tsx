'use client';

import Link from 'next/link';
import {
  FileText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

interface HeaderProps {
  providerStatus?: {
    loaded: boolean;
    providerConfigured: boolean;
    model: string | null;
  };
  onResetWorkspace?: () => void;
  hasWorkspaceContent?: boolean;
}

export function Header({
  providerStatus,
  onResetWorkspace,
  hasWorkspaceContent = false,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg py-0.5 text-slate-900 transition-opacity hover:opacity-90"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
              <ShieldCheck className="h-5 w-5 text-blue-400" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight text-slate-900">
                BriefReady
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                Verified Brief Review
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href="/#workspace"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              Workspace
            </Link>
            <Link
              href="/#how-it-works"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              How it works
            </Link>
            <Link
              href="/privacy"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              Privacy
            </Link>
            <Link
              href="/report"
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Round 2 Report
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {providerStatus?.loaded && (
            <div
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium sm:inline-flex ${
                providerStatus.providerConfigured
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
              title={
                providerStatus.providerConfigured
                  ? `Live AI provider configured (${providerStatus.model ?? 'OpenAI'})`
                  : 'OPENAI_API_KEY not configured on server; Demo & Rule-Based modes active'
              }
            >
              {providerStatus.providerConfigured ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Live AI Ready ({providerStatus.model ?? 'OpenAI'})</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  <span>Demo / Fallback Mode</span>
                </>
              )}
            </div>
          )}

          {onResetWorkspace && (
            <button
              type="button"
              onClick={onResetWorkspace}
              disabled={!hasWorkspaceContent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Workspace</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-slate-100 bg-slate-50/80 px-2 py-1.5 text-xs font-medium text-slate-600 md:hidden"
      >
        <Link href="/#workspace" className="rounded px-2 py-1 hover:text-slate-900">
          Workspace
        </Link>
        <Link href="/#how-it-works" className="rounded px-2 py-1 hover:text-slate-900">
          How it works
        </Link>
        <Link href="/privacy" className="rounded px-2 py-1 hover:text-slate-900">
          Privacy
        </Link>
        <Link href="/report" className="rounded px-2 py-1 hover:text-slate-900">
          Report PDF
        </Link>
      </nav>
    </header>
  );
}
