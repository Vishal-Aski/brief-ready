'use client';

import {
  ArrowRight,
  CheckCircle2,
  FileEdit,
  HelpCircle,
  SearchCheck,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

interface LandingSectionProps {
  onStartBrief: () => void;
  onTrySample: () => void;
}

export function LandingSection({
  onStartBrief,
  onTrySample,
}: LandingSectionProps) {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <SearchCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Anti-Hallucination Project Brief Review System</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
            Turn vague project requests into clear, verified briefs.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Understand what your client actually requested, identify what&apos;s
            missing, and ask the right questions before starting the project.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartBrief}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 active:bg-blue-800"
            >
              <span>Create a Project Brief</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onTrySample}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Try Sample Request</span>
            </button>
          </div>
        </div>

        {/* Three concise value propositions */}
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold text-slate-900">
                Evidence-backed requirements
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Every Confirmed and Unclear item requires an exact verbatim quote
              checked deterministically against the untouched client text.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold text-slate-900">
                Intelligent clarification questions
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Ranked by scope, payment integration, timeline, and budget impact
              so you ask the highest-leverage questions before quoting.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <FileEdit className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold text-slate-900">
                Editable project scope
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Refine the brief, track deliverables, distinguish human edits from
              source evidence, and export to Markdown, TXT, or PDF.
            </p>
          </div>
        </div>

        {/* How it works compact architecture strip */}
        <div
          id="how-it-works"
          className="mt-8 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              How BriefReady Prevents AI Hallucinations
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
              <ShieldAlert className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              No assumptions promoted to confirmed scope
            </span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-xs font-semibold text-blue-700">
                Step 1 · Raw Request Capture
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Paste informal emails or WhatsApp messages. Input stays intact in
                browser memory and is never persisted in an app database.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-xs font-semibold text-blue-700">
                Step 2 · Two-Stage Audit &amp; Verification
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Structured extraction outputs verbatim quotes, then the backend
                verifies exact substrings and computes character offsets.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-xs font-semibold text-blue-700">
                Step 3 · Trace, Edit &amp; Align
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Click any requirement to highlight its exact source span, edit
                scope items, and copy prioritized client questions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
