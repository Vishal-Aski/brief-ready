import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  FileText,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { getProviderConfig } from '@/lib/ai/provider';

export const dynamic = 'force-dynamic';

export default function ReportPage() {
  const config = getProviderConfig();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        providerStatus={{
          loaded: true,
          providerConfigured: config.configured,
          model: config.configured ? config.model : null,
        }}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to BriefReady Workspace</span>
        </Link>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                <FileText className="h-5 w-5 text-blue-400" aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  CodeElitePune – Hack With Pune · Round 2
                </div>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                  BriefReady — Round 2 Project Report
                </h1>
                <p className="mt-1 text-xs text-slate-600">
                  From vague client requests to verified, actionable project
                  briefs.
                </p>
              </div>
            </div>

            <a
              href="/BriefReady_Round2_Project_Report.pdf"
              download="BriefReady_Round2_Project_Report.pdf"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Official Report PDF</span>
            </a>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Users className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <h2>Team Tech Duo</h2>
              </div>
              <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                <li>
                  <strong>Vishal Umesh Aski</strong> — Team Lead &amp; AI
                  Engineer (extraction schema, deterministic evidence validator,
                  question-ranking engine, frontend &amp; UX).
                </li>
                <li>
                  <strong>Harshita Mallikarjun Kolakur</strong> — Backend &amp; QA
                  Lead (API request validation, rate limiting, test suite,
                  documentation &amp; deployment preparation).
                </li>
              </ul>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <h2>Anti-Hallucination Core</h2>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                BriefReady runs a two-stage verification pipeline: Stage 1
                extracts strict JSON structured items with verbatim quotes;
                Stage 2 deterministically validates exact character substrings
                without normalizing case, punctuation, or whitespace and
                computes backend UTF-16 offsets. Unverified claims are withheld
                with transparent warnings.
              </p>
            </section>
          </div>

          <section className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <h2>Included Report Sections</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              The downloadable PDF report (
              <code>public/BriefReady_Round2_Project_Report.pdf</code>)
              documents the problem statement, two-stage verification
              architecture diagram, Next.js + TypeScript + OpenAI + Zod stack,
              stateless privacy design, actual verified test suite results,
              known limitations, and repository/deployment details.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
