import Link from 'next/link';
import { Shield } from 'lucide-react';

interface PrivacyNoticeProps {
  providerConfigured: boolean;
}

export function PrivacyNotice({ providerConfigured }: PrivacyNoticeProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
      <div className="flex items-start gap-2 sm:items-center">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 sm:mt-0" aria-hidden="true" />
        <span>
          Stateless backend — BriefReady stores no client messages in a
          database.{' '}
          {providerConfigured
            ? 'In Live AI mode, submitted text is sent to the configured OpenAI API for extraction.'
            : 'In Demo / Rule-Based mode, text stays on your application server without third-party AI calls.'}
        </span>
      </div>
      <Link
        href="/privacy"
        className="shrink-0 font-semibold text-blue-600 hover:text-blue-700 hover:underline"
      >
        Full Privacy Disclosure →
      </Link>
    </div>
  );
}
