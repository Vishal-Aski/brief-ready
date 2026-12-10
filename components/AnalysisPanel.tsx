'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  HelpCircle,
  Info,
  ListChecks,
  MessageCircleQuestion,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import type {
  ActiveHighlight,
  AuditItem,
  ClarificationQuestion,
  DeliverableItem,
  DraftBrief,
  NormalizedAnalysisResult,
  RequirementStatus,
  VagueTermFinding,
} from '@/lib/types';
import { BriefEditor } from '@/components/BriefEditor';
import { ClarificationQuestions } from '@/components/ClarificationQuestions';
import { DeliverablesChecklist } from '@/components/DeliverablesChecklist';
import { ErrorState } from '@/components/ErrorState';
import { ExportControls } from '@/components/ExportControls';
import { LoadingState } from '@/components/LoadingState';
import { RequirementCard, VagueTermCard } from '@/components/RequirementCard';
import { VerificationWarningBanner } from '@/components/VerificationWarning';

export type WorkspaceTab =
  | 'audit'
  | 'brief'
  | 'deliverables'
  | 'questions';

interface AnalysisPanelProps {
  result: NormalizedAnalysisResult | null;
  isAnalyzing: boolean;
  error: { message: string; code?: string } | null;
  activeHighlight: ActiveHighlight | null;
  onRetry: () => void;
  onInspectAuditItem: (item: AuditItem) => void;
  onInspectVagueTerm: (finding: VagueTermFinding) => void;
  onChangeBrief: (nextBrief: DraftBrief) => void;
  onResetBrief: () => void;
  onChangeDeliverables: (nextDeliverables: DeliverableItem[]) => void;
  onResetDeliverables: () => void;
  onChangeQuestions: (nextQuestions: ClarificationQuestion[]) => void;
}

export function AnalysisPanel({
  result,
  isAnalyzing,
  error,
  activeHighlight,
  onRetry,
  onInspectAuditItem,
  onInspectVagueTerm,
  onChangeBrief,
  onResetBrief,
  onChangeDeliverables,
  onResetDeliverables,
  onChangeQuestions,
}: AnalysisPanelProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('audit');
  const [statusFilter, setStatusFilter] = useState<'all' | RequirementStatus>(
    'all'
  );

  if (isAnalyzing) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <ErrorState
        message={error.message}
        code={error.code}
        onRetry={onRetry}
      />
    );
  }

  if (!result) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5 text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <SearchCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold">Analysis Workspace</h2>
            <p className="text-xs text-slate-500">
              Paste a client message on the left or try the sample request to
              begin.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs font-bold text-slate-800">
              1. Requirement Audit
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Separates Confirmed, Unclear, and Missing requirements with exact
              source offsets and vague-term flags.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs font-bold text-slate-800">
              2. Draft Project Brief
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Editable scope document leaving unconfirmed items explicitly marked
              &ldquo;To be confirmed&rdquo;.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs font-bold text-slate-800">
              3. Deliverables Checklist
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Interactive deliverable tracker separating confirmed scope from
              suggested items needing confirmation.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs font-bold text-slate-800">
              4. Client Clarification Questions
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Ranked HIGH / MEDIUM / LOW questions with one-click email/chat copy
              and Markdown/TXT/PDF exports.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const { counts } = result.metadata;
  const filteredItems =
    statusFilter === 'all'
      ? result.items
      : result.items.filter((item) => item.status === statusFilter);

  const tabs: Array<{
    id: WorkspaceTab;
    label: string;
    count?: number;
    Icon: typeof ClipboardList;
  }> = [
    {
      id: 'audit',
      label: 'Requirement Audit',
      count: result.items.length,
      Icon: SearchCheck,
    },
    {
      id: 'brief',
      label: 'Draft Project Brief',
      Icon: FileCheck2,
    },
    {
      id: 'deliverables',
      label: 'Deliverables Checklist',
      count: result.deliverables.length,
      Icon: ListChecks,
    },
    {
      id: 'questions',
      label: 'Client Questions',
      count: result.clarificationQuestions.length,
      Icon: MessageCircleQuestion,
    },
  ];

  const isLiveAi = result.metadata.mode === 'live_ai';

  return (
    <div className="space-y-4">
      {/* Mode transparency banner */}
      <div
        data-testid="analysis-mode-banner"
        className={`rounded-xl border p-3.5 text-xs ${
          isLiveAi
            ? 'border-blue-200 bg-blue-50/70 text-blue-950'
            : 'border-amber-200 bg-amber-50/80 text-amber-950'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold">
            {isLiveAi ? (
              <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
            ) : (
              <Info className="h-4 w-4 text-amber-700" aria-hidden="true" />
            )}
            <span>{result.metadata.modeLabel}</span>
          </div>

          {result.metadata.modelName && (
            <span className="rounded bg-white/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
              Model: {result.metadata.modelName}
            </span>
          )}
        </div>

        <p className="mt-1.5 leading-relaxed">
          {result.metadata.notice ??
            'All Confirmed and Unclear requirements shown below passed deterministic Stage 2 exact-substring verification against the original client message.'}
        </p>
      </div>

      {/* Three-State Classification Summary Counts */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confirmed</span>
          </div>
          <div
            data-testid="count-confirmed"
            className="mt-1 text-xl font-bold text-emerald-950"
          >
            {counts.confirmed}
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unclear</span>
          </div>
          <div
            data-testid="count-unclear"
            className="mt-1 text-xl font-bold text-amber-950"
          >
            {counts.unclear}
          </div>
        </div>

        <div className="rounded-xl border border-slate-300 bg-slate-100/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Missing (TBC)</span>
          </div>
          <div
            data-testid="count-missing"
            className="mt-1 text-xl font-bold text-slate-900"
          >
            {counts.missing}
          </div>
        </div>

        <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-orange-800">
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Vague Terms</span>
          </div>
          <div
            data-testid="count-vague"
            className="mt-1 text-xl font-bold text-orange-950"
          >
            {counts.vagueTerms}
          </div>
        </div>
      </div>

      {/* Anti-Hallucination Verification Banner */}
      <VerificationWarningBanner warnings={result.verificationWarnings} />

      {/* Export Controls */}
      <ExportControls result={result} />

      {/* Workspace Section Tabs */}
      <div
        role="tablist"
        aria-label="Analysis workspace sections"
        className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs"
      >
        {tabs.map(({ id, label, count, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
              {typeof count === 'number' && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div role="tabpanel" className="space-y-4">
        {activeTab === 'audit' && (
          <div className="space-y-5">
            {/* Summary + Status Filter */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Audit Summary
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                {result.analysisSummary}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: 'all', label: `All (${result.items.length})` },
                    { key: 'confirmed', label: `Confirmed (${counts.confirmed})` },
                    { key: 'unclear', label: `Unclear (${counts.unclear})` },
                    { key: 'missing', label: `Missing (${counts.missing})` },
                  ] as const
                ).map((filter) => (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => setStatusFilter(filter.key)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      statusFilter === filter.key
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Audit Requirement Cards */}
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <RequirementCard
                  key={item.itemId}
                  item={item}
                  isSelected={activeHighlight?.id === item.itemId}
                  onInspectSource={onInspectAuditItem}
                />
              ))}
            </div>

            {/* Vague & Subjective Terms Section */}
            <section className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Subjective &amp; Vague Terms Detected ({result.vagueTerms.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Click any term to highlight it in the original message
                </span>
              </div>

              {result.vagueTerms.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
                  No subjective or vague descriptors from the detector vocabulary
                  were found in this request.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {result.vagueTerms.map((finding) => (
                    <VagueTermCard
                      key={finding.id}
                      finding={finding}
                      isSelected={activeHighlight?.id === finding.id}
                      onInspectTerm={onInspectVagueTerm}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'brief' && (
          <BriefEditor
            draftBrief={result.draftBrief}
            onChangeBrief={onChangeBrief}
            onResetBrief={onResetBrief}
          />
        )}

        {activeTab === 'deliverables' && (
          <DeliverablesChecklist
            deliverables={result.deliverables}
            onChangeDeliverables={onChangeDeliverables}
            onResetDeliverables={onResetDeliverables}
          />
        )}

        {activeTab === 'questions' && (
          <ClarificationQuestions
            questions={result.clarificationQuestions}
            projectName={result.draftBrief.projectOverview.projectName}
            onChangeQuestions={onChangeQuestions}
          />
        )}
      </div>
    </div>
  );
}
