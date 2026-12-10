'use client';

import type { RefObject } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Eraser,
  Lock,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MAX_SOURCE_TEXT_LENGTH } from '@/lib/validation/request';
import type { ActiveHighlight } from '@/lib/types';
import { SourceHighlighter } from '@/components/SourceHighlighter';

interface SourceEditorProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  sourceText: string;
  analyzedSourceText: string | null;
  isAnalyzing: boolean;
  activeHighlight: ActiveHighlight | null;
  hasSavedLocalDraft: boolean;
  localDraftNotice: string | null;
  onChangeText: (value: string) => void;
  onLoadSample: () => void;
  onClearInput: () => void;
  onAnalyze: () => void;
  onSelectOccurrence: (index: number) => void;
  onClearHighlight: () => void;
  onSaveLocalDraft: () => void;
  onDeleteLocalDraft: () => void;
}

export function SourceEditor({
  textareaRef,
  sourceText,
  analyzedSourceText,
  isAnalyzing,
  activeHighlight,
  hasSavedLocalDraft,
  localDraftNotice,
  onChangeText,
  onLoadSample,
  onClearInput,
  onAnalyze,
  onSelectOccurrence,
  onClearHighlight,
  onSaveLocalDraft,
  onDeleteLocalDraft,
}: SourceEditorProps) {
  const charCount = sourceText.length;
  const isOverLimit = charCount > MAX_SOURCE_TEXT_LENGTH;
  const isEmpty = sourceText.trim().length === 0;
  const hasAnalysisForCurrentText =
    analyzedSourceText !== null && analyzedSourceText === sourceText;
  const sourceModifiedSinceAnalysis =
    analyzedSourceText !== null && analyzedSourceText !== sourceText;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <label
            htmlFor="client-request-input"
            className="text-sm font-bold text-slate-900"
          >
            Original Client Request
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Paste raw WhatsApp messages, emails, or discovery notes. Text is
            retained verbatim for evidence verification.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onLoadSample}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            <span>Sample Request</span>
          </button>

          <button
            type="button"
            onClick={onClearInput}
            disabled={isAnalyzing || (isEmpty && analyzedSourceText === null)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div>
        <textarea
          ref={textareaRef}
          id="client-request-input"
          value={sourceText}
          onChange={(e) => onChangeText(e.target.value)}
          disabled={isAnalyzing}
          rows={9}
          placeholder="Paste the exact client message here... Example: 'Build a modern e-commerce website quickly. It should have payment options and an admin dashboard.'"
          aria-describedby="char-counter-help"
          className={`w-full resize-y rounded-xl border bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
            isOverLimit
              ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200'
          } disabled:cursor-not-allowed disabled:opacity-70`}
        />

        <div
          id="char-counter-help"
          className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <span
            className={
              isOverLimit ? 'font-semibold text-red-600' : 'text-slate-500'
            }
          >
            {charCount.toLocaleString()} / {MAX_SOURCE_TEXT_LENGTH.toLocaleString()}{' '}
            characters
            {isOverLimit ? ' (exceeds limit)' : ''}
          </span>

          <span className="inline-flex items-center gap-1 text-slate-500">
            <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
            <span>Not saved to any server database</span>
          </span>
        </div>
      </div>

      {sourceModifiedSinceAnalysis && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <span>
            You edited the source text after the previous audit. Click{' '}
            <strong>Analyze Request</strong> again to re-verify quotations and
            offsets against your updated message.
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={onAnalyze}
        disabled={isAnalyzing || isEmpty || isOverLimit}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 active:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
      >
        <Play className="h-4 w-4" aria-hidden="true" />
        <span>{isAnalyzing ? 'Analyzing & Verifying...' : 'Analyze Request'}</span>
      </button>

      {/* Traceable Source Highlight Panel when audit matches current source */}
      {analyzedSourceText !== null && (
        <div className="space-y-2">
          {!hasAnalysisForCurrentText && (
            <p className="text-[11px] font-medium text-slate-500">
              Showing evidence highlights against the last audited snapshot:
            </p>
          )}
          <SourceHighlighter
            sourceText={analyzedSourceText}
            activeHighlight={activeHighlight}
            onSelectOccurrence={onSelectOccurrence}
            onClearHighlight={onClearHighlight}
          />
        </div>
      )}

      {/* Explicit opt-in local draft controls (never silent persistence) */}
      <div className="border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500">
            Optional Local Device Draft (browser-only, opt-in)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onSaveLocalDraft}
              disabled={isEmpty}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <BookmarkCheck className="h-3 w-3 text-blue-600" aria-hidden="true" />
              <span>Save Local Draft</span>
            </button>
            {hasSavedLocalDraft && (
              <button
                type="button"
                onClick={onDeleteLocalDraft}
                className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Delete Saved Draft</span>
              </button>
            )}
          </div>
        </div>
        {localDraftNotice && (
          <p role="status" className="mt-1.5 text-[11px] text-slate-600">
            {localDraftNotice}
          </p>
        )}
      </div>
    </div>
  );
}
