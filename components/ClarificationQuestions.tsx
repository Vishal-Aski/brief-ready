'use client';

import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { formatClarificationQuestionsForCopy } from '@/lib/export/text';
import { triggerFileDownload } from '@/lib/export/pdf';
import {
  CATEGORY_LABELS,
  type ClarificationQuestion,
  type QuestionPriority,
} from '@/lib/types';

interface ClarificationQuestionsProps {
  questions: ClarificationQuestion[];
  projectName: string;
  onChangeQuestions: (next: ClarificationQuestion[]) => void;
}

const PRIORITY_STYLES: Record<
  QuestionPriority,
  { badge: string; label: string }
> = {
  high: {
    badge: 'border-red-200 bg-red-50 text-red-800',
    label: 'HIGH',
  },
  medium: {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    label: 'MEDIUM',
  },
  low: {
    badge: 'border-slate-200 bg-slate-100 text-slate-700',
    label: 'LOW',
  },
};

export function ClarificationQuestions({
  questions,
  projectName,
  onChangeQuestions,
}: ClarificationQuestionsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyAllFeedback, setCopyAllFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [newQuestion, setNewQuestion] = useState('');
  const [newWhy, setNewWhy] = useState('');
  const [newPriority, setNewPriority] = useState<QuestionPriority>('high');

  const copyText = async (text: string, idForBadge: string | 'ALL') => {
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(text);

      if (idForBadge === 'ALL') {
        setCopyAllFeedback({
          type: 'success',
          message: 'All client questions copied to clipboard.',
        });
        setTimeout(() => setCopyAllFeedback(null), 3000);
      } else {
        setCopiedId(idForBadge);
        setTimeout(() => setCopiedId(null), 2000);
      }
    } catch {
      if (idForBadge === 'ALL') {
        setCopyAllFeedback({
          type: 'error',
          message:
            'Clipboard permission denied or unavailable. Use Download Questions (.txt) instead.',
        });
      } else {
        setCopyAllFeedback({
          type: 'error',
          message:
            'Clipboard permission denied. Please copy the question text manually or download the .txt file.',
        });
      }
    }
  };

  const handleCopyAll = async () => {
    const formatted = formatClarificationQuestionsForCopy(
      questions,
      projectName
    );
    await copyText(formatted, 'ALL');
  };

  const handleDownloadQuestions = () => {
    const formatted = formatClarificationQuestionsForCopy(
      questions,
      projectName
    );
    triggerFileDownload(
      formatted,
      'briefready-clarification-questions.txt',
      'text/plain;charset=utf-8'
    );
  };

  const updateQuestionText = (id: string, text: string) => {
    onChangeQuestions(
      questions.map((q) =>
        q.questionId === id ? { ...q, question: text, isUserEdited: true } : q
      )
    );
  };

  const updatePriority = (id: string, priority: QuestionPriority) => {
    onChangeQuestions(
      questions.map((q) =>
        q.questionId === id ? { ...q, priority, isUserEdited: true } : q
      )
    );
  };

  const deleteQuestion = (id: string) => {
    onChangeQuestions(questions.filter((q) => q.questionId !== id));
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newQuestion.trim();
    if (!trimmed) return;

    const added: ClarificationQuestion = {
      questionId: `Q-USER-${Date.now()}`,
      question: trimmed,
      priority: newPriority,
      whyItMatters:
        newWhy.trim() || 'Added during reviewer pre-quote assessment.',
      category: 'features_and_functionality',
      relatedItemId: null,
      relatedRequirement: 'Reviewer-added question',
      rankScore: newPriority === 'high' ? 350 : newPriority === 'medium' ? 250 : 150,
      isUserEdited: true,
    };

    onChangeQuestions([added, ...questions]);
    setNewQuestion('');
    setNewWhy('');
  };

  return (
    <div className="space-y-4">
      {/* Prominent Copy All Action Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Prioritized Client Clarification Questions
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Ranked deterministically by scope, integration, timeline, and
              budget impact. Ready to paste into email or WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAll}
              disabled={questions.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold tracking-wide text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>COPY ALL CLIENT QUESTIONS</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadQuestions}
              disabled={questions.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download (.txt)</span>
            </button>
          </div>
        </div>

        {copyAllFeedback && (
          <p
            role="status"
            className={`mt-2.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              copyAllFeedback.type === 'error'
                ? 'bg-red-50 text-red-800'
                : 'bg-emerald-50 text-emerald-800'
            }`}
          >
            {copyAllFeedback.message}
          </p>
        )}
      </div>

      {/* Question Cards */}
      {questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
          No clarification questions remaining. Add a custom question below if
          needed.
        </div>
      ) : (
        <ul className="space-y-3">
          {questions.map((q) => {
            const style = PRIORITY_STYLES[q.priority];
            const isCopied = copiedId === q.questionId;
            return (
              <li
                key={q.questionId}
                data-testid={`question-item-${q.questionId}`}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Priority for ${q.questionId}`}
                      value={q.priority}
                      onChange={(e) =>
                        updatePriority(
                          q.questionId,
                          e.target.value as QuestionPriority
                        )
                      }
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase focus:outline-none ${style.badge}`}
                    >
                      <option value="high">HIGH</option>
                      <option value="medium">MEDIUM</option>
                      <option value="low">LOW</option>
                    </select>

                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {CATEGORY_LABELS[q.category]}
                    </span>

                    {q.relatedRequirement && (
                      <span className="text-[11px] text-slate-500">
                        Related: {q.relatedRequirement}
                      </span>
                    )}

                    {q.isUserEdited && (
                      <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                        <Edit3 className="h-3 w-3" aria-hidden="true" />
                        Edited
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyText(q.question, q.questionId)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteQuestion(q.questionId)}
                      aria-label={`Delete question ${q.questionId}`}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  aria-label={`Edit question ${q.questionId}`}
                  value={q.question}
                  onChange={(e) =>
                    updateQuestionText(q.questionId, e.target.value)
                  }
                  className="mt-2.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />

                <p className="mt-2 text-xs text-slate-600">
                  <strong className="text-slate-800">Why it matters:</strong>{' '}
                  {q.whyItMatters}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {/* Add Custom Question */}
      <form
        onSubmit={handleAddQuestion}
        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
      >
        <h4 className="text-xs font-bold text-slate-800">
          Add Custom Clarification Question
        </h4>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-[auto_1fr_1fr_auto]">
          <select
            aria-label="New question priority"
            value={newPriority}
            onChange={(e) =>
              setNewPriority(e.target.value as QuestionPriority)
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            <option value="high">HIGH</option>
            <option value="medium">MEDIUM</option>
            <option value="low">LOW</option>
          </select>
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Question for client..."
            aria-label="New clarification question"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="text"
            value={newWhy}
            onChange={(e) => setNewWhy(e.target.value)}
            placeholder="Why the answer matters..."
            aria-label="Reason new question matters"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newQuestion.trim()}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </form>
    </div>
  );
}
