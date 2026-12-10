'use client';

import { useState } from 'react';
import {
  Edit3,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  type BriefEntry,
  type DraftBrief,
} from '@/lib/types';

interface BriefEditorProps {
  draftBrief: DraftBrief;
  onChangeBrief: (nextBrief: DraftBrief) => void;
  onResetBrief: () => void;
}

type ScopeBucketKey = keyof DraftBrief['confirmedScope'];

const SCOPE_BUCKETS: Array<{ key: ScopeBucketKey; title: string }> = [
  { key: 'functionalities', title: 'Confirmed Functionalities' },
  { key: 'designRequirements', title: 'Confirmed Design Requirements' },
  { key: 'technicalRequirements', title: 'Confirmed Technical Requirements' },
  { key: 'deliverables', title: 'Confirmed Deliverables' },
];

export function BriefEditor({
  draftBrief,
  onChangeBrief,
  onResetBrief,
}: BriefEditorProps) {
  const [newItemTexts, setNewItemTexts] = useState<Record<ScopeBucketKey, string>>({
    functionalities: '',
    designRequirements: '',
    technicalRequirements: '',
    deliverables: '',
  });

  const updateOverviewField = (
    field: keyof DraftBrief['projectOverview']['isUserEdited'],
    value: string
  ) => {
    onChangeBrief({
      ...draftBrief,
      projectOverview: {
        ...draftBrief.projectOverview,
        [field]: value,
        isUserEdited: {
          ...draftBrief.projectOverview.isUserEdited,
          [field]: true,
        },
      },
    });
  };

  const updateScopeEntry = (
    bucket: ScopeBucketKey,
    id: string,
    nextText: string
  ) => {
    onChangeBrief({
      ...draftBrief,
      confirmedScope: {
        ...draftBrief.confirmedScope,
        [bucket]: draftBrief.confirmedScope[bucket].map((entry) =>
          entry.id === id
            ? {
                ...entry,
                text: nextText,
                isUserEdited: true,
              }
            : entry
        ),
      },
    });
  };

  const deleteScopeEntry = (bucket: ScopeBucketKey, id: string) => {
    onChangeBrief({
      ...draftBrief,
      confirmedScope: {
        ...draftBrief.confirmedScope,
        [bucket]: draftBrief.confirmedScope[bucket].filter(
          (entry) => entry.id !== id
        ),
      },
    });
  };

  const addScopeEntry = (bucket: ScopeBucketKey) => {
    const text = newItemTexts[bucket].trim();
    if (!text) return;

    const newEntry: BriefEntry = {
      id: `USER-${bucket}-${Date.now()}`,
      text,
      status: 'user_custom',
      linkedItemId: null,
      evidenceQuote: null,
      isUserEdited: true,
    };

    onChangeBrief({
      ...draftBrief,
      confirmedScope: {
        ...draftBrief.confirmedScope,
        [bucket]: [...draftBrief.confirmedScope[bucket], newEntry],
      },
    });

    setNewItemTexts((prev) => ({ ...prev, [bucket]: '' }));
  };

  const updateOpenDecision = (
    id: string,
    field: 'statement' | 'requiredDecision',
    value: string
  ) => {
    onChangeBrief({
      ...draftBrief,
      openDecisions: draftBrief.openDecisions.map((item) =>
        item.id === id
          ? { ...item, [field]: value, isUserEdited: true }
          : item
      ),
    });
  };

  const deleteOpenDecision = (id: string) => {
    onChangeBrief({
      ...draftBrief,
      openDecisions: draftBrief.openDecisions.filter((item) => item.id !== id),
    });
  };

  const updateMissingValue = (id: string, value: string) => {
    onChangeBrief({
      ...draftBrief,
      missingInformation: draftBrief.missingInformation.map((item) =>
        item.id === id ? { ...item, value, isUserEdited: true } : item
      ),
    });
  };

  const overviewFields: Array<{
    key: keyof DraftBrief['projectOverview']['isUserEdited'];
    label: string;
    multiline?: boolean;
  }> = [
    { key: 'projectName', label: 'Project Name' },
    { key: 'projectObjective', label: 'Project Objective', multiline: true },
    { key: 'projectSummary', label: 'Project Summary', multiline: true },
    { key: 'targetAudience', label: 'Target Audience' },
    { key: 'platform', label: 'Platform' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
        <div className="text-xs text-slate-600">
          <strong className="text-slate-900">Editable Draft Brief:</strong>{' '}
          Editing any source-verified statement immediately switches its badge
          to <span className="font-semibold text-blue-700">User Edited</span>{' '}
          so client-verified facts and human edits never blur together.
        </div>
        <button
          type="button"
          onClick={onResetBrief}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Brief Edits</span>
        </button>
      </div>

      {/* 1. Project Overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">Project Overview</h3>
        <div className="mt-3 grid gap-3.5">
          {overviewFields.map(({ key, label, multiline }) => {
            const value = draftBrief.projectOverview[key];
            const edited = draftBrief.projectOverview.isUserEdited[key];
            const inputId = `brief-overview-${key}`;
            return (
              <div key={key}>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label
                    htmlFor={inputId}
                    className="text-xs font-semibold text-slate-700"
                  >
                    {label}
                  </label>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      edited
                        ? 'bg-blue-50 text-blue-700'
                        : value === 'To be confirmed'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {edited
                      ? 'User Edited'
                      : value === 'To be confirmed'
                        ? 'To be confirmed'
                        : 'Source-Grounded'}
                  </span>
                </div>
                {multiline ? (
                  <textarea
                    id={inputId}
                    rows={2}
                    value={value}
                    onChange={(e) => updateOverviewField(key, e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                ) : (
                  <input
                    id={inputId}
                    type="text"
                    value={value}
                    onChange={(e) => updateOverviewField(key, e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Confirmed Project Scope */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">
          Confirmed Project Scope
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Only requirements backed by verified verbatim quotations appear here
          initially. Missing details remain excluded.
        </p>

        <div className="mt-4 space-y-5">
          {SCOPE_BUCKETS.map(({ key, title }) => {
            const entries = draftBrief.confirmedScope[key];
            return (
              <div
                key={key}
                className="rounded-lg border border-slate-100 bg-slate-50/50 p-3"
              >
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  {title}
                </h4>

                {entries.length === 0 ? (
                  <p className="mt-2 text-xs italic text-slate-500">
                    To be confirmed — no confirmed items extracted for this
                    category yet.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {entries.map((entry) => (
                      <li
                        key={entry.id}
                        className="rounded-lg border border-slate-200 bg-white p-2.5"
                      >
                        <div className="flex items-start gap-2">
                          <input
                            type="text"
                            aria-label={`${title} item`}
                            value={entry.text}
                            onChange={(e) =>
                              updateScopeEntry(key, entry.id, e.target.value)
                            }
                            className="flex-1 rounded border border-transparent px-1.5 py-1 text-xs font-medium text-slate-900 hover:border-slate-200 focus:border-blue-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => deleteScopeEntry(key, entry.id)}
                            aria-label={`Remove ${entry.text}`}
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 px-1.5 text-[11px]">
                          {entry.isUserEdited ? (
                            <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 font-semibold text-blue-700">
                              <Edit3 className="h-3 w-3" aria-hidden="true" />
                              User Edited
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                              Verified Evidence
                            </span>
                          )}

                          {entry.evidenceQuote && (
                            <span className="font-mono text-[10px] text-slate-500">
                              {entry.isUserEdited
                                ? `Original quote before edit: "${entry.evidenceQuote}"`
                                : `Quote: "${entry.evidenceQuote}"`}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={newItemTexts[key]}
                    onChange={(e) =>
                      setNewItemTexts((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addScopeEntry(key);
                      }
                    }}
                    placeholder={`Add custom note/item to ${title.toLowerCase()}...`}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addScopeEntry(key)}
                    disabled={!newItemTexts[key].trim()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Open Decisions */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">
          Open Decisions (Unclear Items)
        </h3>
        {draftBrief.openDecisions.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            No open decisions extracted.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {draftBrief.openDecisions.map((decision) => (
              <div
                key={decision.id}
                className="rounded-lg border border-amber-200 bg-amber-50/40 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <input
                    type="text"
                    aria-label="Open decision statement"
                    value={decision.statement}
                    onChange={(e) =>
                      updateOpenDecision(decision.id, 'statement', e.target.value)
                    }
                    className="flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-xs font-semibold text-slate-900 hover:border-amber-300 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => deleteOpenDecision(decision.id)}
                    aria-label="Remove open decision"
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-1 px-1 font-mono text-[10px] text-amber-900">
                  {decision.isUserEdited
                    ? `User Edited · Original quote: "${decision.evidenceQuote}"`
                    : `Source quote: "${decision.evidenceQuote}"`}
                </p>
                <input
                  type="text"
                  aria-label="Required client decision"
                  value={decision.requiredDecision}
                  onChange={(e) =>
                    updateOpenDecision(
                      decision.id,
                      'requiredDecision',
                      e.target.value
                    )
                  }
                  className="mt-2 w-full rounded-md border border-amber-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Missing Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">
          Missing Information (To Be Confirmed)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Update placeholders once the client responds with concrete answers.
        </p>
        {draftBrief.missingInformation.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            No missing parameters recorded.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {draftBrief.missingInformation.map((missing) => (
              <div
                key={missing.id}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    {missing.label}
                  </span>
                  <span className="rounded bg-slate-200/70 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                    {CATEGORY_LABELS[missing.category]}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  {missing.riskNote}
                </p>
                <input
                  type="text"
                  aria-label={`Resolution status for ${missing.label}`}
                  value={missing.value}
                  onChange={(e) =>
                    updateMissingValue(missing.id, e.target.value)
                  }
                  className="mt-2 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Custom Reviewer Notes */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <label
          htmlFor="brief-custom-notes"
          className="text-sm font-bold text-slate-900"
        >
          Reviewer &amp; Quoting Notes
        </label>
        <p className="mt-0.5 text-xs text-slate-500">
          Add internal estimation notes, assumptions to confirm on a discovery
          call, or pricing caveats.
        </p>
        <textarea
          id="brief-custom-notes"
          rows={3}
          value={draftBrief.customNotes}
          onChange={(e) =>
            onChangeBrief({ ...draftBrief, customNotes: e.target.value })
          }
          placeholder="Add internal review notes here..."
          className="mt-2.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
        />
      </section>
    </div>
  );
}
