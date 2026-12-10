'use client';

import { useState } from 'react';
import { CheckSquare, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import type { DeliverableItem, DeliverableScopeGroup } from '@/lib/types';

interface DeliverablesChecklistProps {
  deliverables: DeliverableItem[];
  onChangeDeliverables: (next: DeliverableItem[]) => void;
  onResetDeliverables: () => void;
}

const GROUP_BADGES: Record<
  DeliverableScopeGroup,
  { label: string; className: string }
> = {
  confirmed: {
    label: 'Confirmed Scope',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  unclear: {
    label: 'Unclear Scope',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  suggested_tbc: {
    label: 'Suggested · To be confirmed',
    className: 'border-slate-300 bg-slate-100 text-slate-700',
  },
  user_added: {
    label: 'User Added',
    className: 'border-blue-200 bg-blue-50 text-blue-700',
  },
};

export function DeliverablesChecklist({
  deliverables,
  onChangeDeliverables,
  onResetDeliverables,
}: DeliverablesChecklistProps) {
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const totalCount = deliverables.length;
  const completedCount = deliverables.filter((d) => d.completed).length;
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const toggleComplete = (id: string) => {
    onChangeDeliverables(
      deliverables.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const updateField = (
    id: string,
    field: 'description' | 'userNotes',
    value: string
  ) => {
    onChangeDeliverables(
      deliverables.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
              isUserEdited: field === 'description' ? true : item.isUserEdited,
            }
          : item
      )
    );
  };

  const deleteItem = (id: string) => {
    onChangeDeliverables(deliverables.filter((item) => item.id !== id));
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) return;

    const customItem: DeliverableItem = {
      id: `DEL-USER-${Date.now()}`,
      name: trimmedName,
      description:
        newDescription.trim() ||
        'Custom deliverable added during human brief review.',
      scopeGroup: 'user_added',
      linkedItemId: null,
      evidenceQuote: null,
      completed: false,
      userNotes: '',
      isUserEdited: true,
    };

    onChangeDeliverables([...deliverables, customItem]);
    setNewName('');
    setNewDescription('');
  };

  return (
    <div className="space-y-4">
      {/* Progress Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Deliverables Checklist
            </h3>
            <p className="text-xs text-slate-500">
              Confirmed deliverables are strictly separated from unclear and
              suggested items requiring client confirmation.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              data-testid="deliverables-progress-label"
              className="text-xs font-bold text-slate-800"
            >
              {completedCount} / {totalCount} complete ({percentage}%)
            </span>
            <button
              type="button"
              onClick={onResetDeliverables}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Progress</span>
            </button>
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Deliverables completion percentage"
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-200"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Checklist items */}
      {deliverables.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
          No deliverables extracted yet. Add custom deliverables below.
        </div>
      ) : (
        <ul className="space-y-3">
          {deliverables.map((item) => {
            const badge = GROUP_BADGES[item.scopeGroup];
            return (
              <li
                key={item.id}
                data-testid={`deliverable-item-${item.id}`}
                className={`rounded-xl border bg-white p-4 shadow-2xs transition-colors ${
                  item.completed ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.completed}
                    aria-label={`Mark ${item.name} as ${item.completed ? 'incomplete' : 'complete'}`}
                    onClick={() => toggleComplete(item.id)}
                    className="mt-0.5 shrink-0 text-blue-600 hover:text-blue-700"
                  >
                    {item.completed ? (
                      <CheckSquare className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Square className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            item.completed
                              ? 'text-slate-500 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {item.name}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        {item.isUserEdited && item.scopeGroup !== 'user_added' && (
                          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                            User Edited
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteItem(item.id)}
                        aria-label={`Delete deliverable ${item.name}`}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <input
                      type="text"
                      aria-label={`Description for ${item.name}`}
                      value={item.description}
                      onChange={(e) =>
                        updateField(item.id, 'description', e.target.value)
                      }
                      className="mt-2 w-full rounded-md border border-slate-200 bg-slate-50/60 px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />

                    {item.evidenceQuote && !item.isUserEdited && (
                      <p className="mt-1.5 font-mono text-[10px] text-slate-500">
                        Source reference: &ldquo;{item.evidenceQuote}&rdquo;
                      </p>
                    )}

                    <input
                      type="text"
                      aria-label={`Notes for ${item.name}`}
                      value={item.userNotes}
                      onChange={(e) =>
                        updateField(item.id, 'userNotes', e.target.value)
                      }
                      placeholder="Optional implementation or handover notes..."
                      className="mt-2 w-full rounded-md border border-dashed border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Add Custom Deliverable */}
      <form
        onSubmit={handleAddCustom}
        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
      >
        <h4 className="text-xs font-bold text-slate-800">
          Add Custom Deliverable
        </h4>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Deliverable name..."
            aria-label="New deliverable name"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="text"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Short description..."
            aria-label="New deliverable description"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Deliverable</span>
          </button>
        </div>
      </form>
    </div>
  );
}
