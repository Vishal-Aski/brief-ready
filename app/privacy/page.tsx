import Link from 'next/link';
import {
  ArrowLeft,
  DatabaseZap,
  Eraser,
  HardDrive,
  Lock,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { getProviderConfig } from '@/lib/ai/provider';

export const dynamic = 'force-dynamic';

export default function PrivacyPage() {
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
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Privacy &amp; Data Handling Disclosure
              </h1>
              <p className="text-xs text-slate-500">
                Transparent explanation of how client messages are processed
                without silent storage or fabricated privacy claims.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Send className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <h2>What Text Is Processed</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Only the client request text you paste into the Original Client
                Request box and submit via <strong>Analyze Request</strong> is
                processed. BriefReady requires no registration, login, or
                account profile.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <DatabaseZap className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <h2>No Application Database</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                The BriefReady backend is stateless. Submitted client messages,
                extracted requirements, and your edits are never saved into an
                application database and are never logged to server logs.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Lock className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <h2>Third-Party AI Provider Disclosure</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {config.configured
                  ? `Live AI mode is currently configured (${config.model}). When you submit a request in Live AI mode, the server sends your source text over HTTPS to OpenAI solely to generate structured extraction JSON. BriefReady does not assert zero-data-retention beyond your OpenAI organization API settings.`
                  : 'Live AI mode is currently NOT configured (OPENAI_API_KEY is unset). In Demo Sample and Rule-Based Fallback modes, submitted text is processed locally on your application server without transmitting data to OpenAI. When OPENAI_API_KEY is configured, submitted text is sent to OpenAI over HTTPS for structured extraction.'}
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <HardDrive className="h-4 w-4 text-slate-700" aria-hidden="true" />
                <h2>Optional Local-Device Drafts</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Working analyses and brief edits live strictly in browser memory
                by default. BriefReady never silently persists confidential
                client text. Drafts are written to your browser&apos;s{' '}
                <code>localStorage</code> only when you explicitly click{' '}
                <strong>Save Local Draft</strong>, and can be wiped immediately
                with <strong>Delete Saved Draft</strong>.
              </p>
            </section>
          </div>

          <section className="mt-6 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Eraser className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <h2>How to Clear Your Workspace</h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
              Click <strong>Clear Workspace</strong> in the top navigation bar
              or <strong>Clear</strong> above the source input to discard all
              in-memory source text, verified audit results, and brief edits
              immediately. Refreshing the page also clears un-saved in-memory
              session state.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
