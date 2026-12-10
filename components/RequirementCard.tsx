'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  HelpCircle,
  MessageSquareWarning,
  SearchCheck,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  type AuditItem,
  type VagueTermFinding,
} from '@/lib/types';

interface RequirementCardProps {
  item: AuditItem;
  isSelected: boolean;
  onInspectSource: (item: AuditItem) => void;
}

const STATUS_STYLES = {
  confirmed: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    border: 'border-slate-200 hover:border-emerald-300',
    selectedBorder: 'border-emerald-500 ring-2 ring-emerald-200',
    label: 'Confirmed',
    Icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  unclear: {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    border: 'border-slate-200 hover:border-amber-300',
    selectedBorder: 'border-amber-500 ring-2 ring-amber-200',
    label: 'Unclear',
    Icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  missing: {
    badge: 'border-slate-300 bg-slate-100 text-slate-700',
    border: 'border-slate-200',
    selectedBorder: 'border-slate-400 ring-2 ring-slate-200',
    label: 'Missing · To be confirmed',
    Icon: HelpCircle,
    iconColor: 'text-slate-600',
  },
} as const;

export function RequirementCard({
  item,
  isSelected,
  onInspectSource,
}: RequirementCardProps) {
  const style = STATUS_STYLES[item.status];
  const StatusIcon = style.Icon;

  return (
    <article
      data-testid={`requirement-card-${item.itemId}`}
      className={`rounded-xl border bg-white p-4 shadow-2xs transition-all ${
        isSelected ? style.selectedBorder : style.border
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-slate-500">
            {item.itemId}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
          >
            <StatusIcon
              className={`h-3.5 w-3.5 ${style.iconColor}`}
              aria-hidden="true"
            />
            <span>{style.label}</span>
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
            {CATEGORY_LABELS[item.category]}
          </span>
        </div>

        {item.evidence && (
          <button
            type="button"
            onClick={() => onInspectSource(item)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              isSelected
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700'
            }`}
          >
            <Crosshair className="h-3 w-3" aria-hidden="true" />
            <span>{isSelected ? 'Highlighted' : 'View Source'}</span>
          </button>
        )}
      </div>

      <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-900">
        {item.status === 'missing' ? (
          <>
            {item.statement}{' '}
            <span className="ml-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
              To be confirmed
            </span>
          </>
        ) : (
          item.statement
        )}
      </p>

      {item.evidence ? (
        <button
          type="button"
          onClick={() => onInspectSource(item)}
          className="mt-3 block w-full rounded-lg border border-slate-200 bg-slate-50/80 p-2.5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40"
        >
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <SearchCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Verified Verbatim Source Evidence
            </span>
            <span className="font-mono text-[10px] text-slate-500">
              offsets {item.evidence.startIndex}..{item.evidence.endIndex}
              {item.evidence.occurrences.length > 1
                ? ` (${item.evidence.occurrences.length} matches)`
                : ''}
            </span>
          </div>
          <blockquote className="mt-1 font-mono text-xs text-slate-800">
            &ldquo;{item.evidence.quote}&rdquo;
          </blockquote>
        </button>
      ) : (
        <div className="mt-2.5 rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-[11px] text-slate-600">
          Status: <strong>To be confirmed</strong> — No source quotation
          exists because the client did not specify this detail.
        </div>
      )}

      {item.riskNote && (
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
          <span className="font-semibold text-slate-700">
            Risk / Explanation:
          </span>{' '}
          {item.riskNote}
        </p>
      )}

      {item.relatedQuestion && (
        <p className="mt-1.5 text-xs leading-relaxed text-blue-900">
          <span className="font-semibold">Clarification Question:</span>{' '}
          {item.relatedQuestion}
        </p>
      )}
    </article>
  );
}

interface VagueTermCardProps {
  finding: VagueTermFinding;
  isSelected: boolean;
  onInspectTerm: (finding: VagueTermFinding) => void;
}

export function VagueTermCard({
  finding,
  isSelected,
  onInspectTerm,
}: VagueTermCardProps) {
  return (
    <article
      data-testid={`vague-term-${finding.id}`}
      className={`rounded-xl border bg-white p-3.5 shadow-2xs transition-all ${
        isSelected
          ? 'border-orange-500 ring-2 ring-orange-200'
          : 'border-slate-200 hover:border-orange-300'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-xs font-bold text-orange-900">
            <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
            &ldquo;{finding.term}&rdquo;
          </span>
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
            {finding.category}
          </span>
          <span className="text-[10px] text-slate-500">
            {finding.detectionSource === 'deterministic_vocabulary'
              ? 'Deterministic vocabulary match'
              : 'AI-suggested & substring verified'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onInspectTerm(finding)}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            isSelected
              ? 'border-orange-600 bg-orange-600 text-white'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-800'
          }`}
        >
          <Crosshair className="h-3 w-3" aria-hidden="true" />
          <span>{isSelected ? 'Highlighted' : 'View in Source'}</span>
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-700">
        <strong className="text-slate-900">Why ambiguous:</strong>{' '}
        {finding.explanation}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">
        <strong className="text-slate-800">Project risk:</strong>{' '}
        {finding.riskNote}
      </p>
      <p className="mt-1.5 rounded-md bg-blue-50/70 px-2.5 py-1.5 text-xs text-blue-950">
        <strong>Suggested question:</strong> {finding.suggestedQuestion}
      </p>
    </article>
  );
}
