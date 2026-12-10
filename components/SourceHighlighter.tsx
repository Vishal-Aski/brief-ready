'use client';

import { useEffect, useMemo, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  X,
} from 'lucide-react';
import type { ActiveHighlight } from '@/lib/types';

interface SourceHighlighterProps {
  sourceText: string;
  activeHighlight: ActiveHighlight | null;
  onSelectOccurrence: (index: number) => void;
  onClearHighlight: () => void;
}

interface TextSegment {
  text: string;
  occurrenceIndex: number | null;
}

function getHighlightColors(status: ActiveHighlight['status'], isActive: boolean) {
  if (status === 'confirmed') {
    return isActive
      ? 'bg-emerald-200 text-emerald-950 ring-2 ring-emerald-600'
      : 'bg-emerald-100 text-emerald-900';
  }
  if (status === 'vague') {
    return isActive
      ? 'bg-orange-200 text-orange-950 ring-2 ring-orange-600'
      : 'bg-orange-100 text-orange-900';
  }
  return isActive
    ? 'bg-amber-200 text-amber-950 ring-2 ring-amber-600'
    : 'bg-amber-100 text-amber-900';
}

export function SourceHighlighter({
  sourceText,
  activeHighlight,
  onSelectOccurrence,
  onClearHighlight,
}: SourceHighlighterProps) {
  const activeMarkRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeHighlight && activeMarkRef.current) {
      activeMarkRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeHighlight]);

  const segments = useMemo<TextSegment[]>(() => {
    if (!activeHighlight || activeHighlight.occurrences.length === 0) {
      return [{ text: sourceText, occurrenceIndex: null }];
    }

    const sorted = [...activeHighlight.occurrences].sort(
      (a, b) => a.startIndex - b.startIndex
    );

    const result: TextSegment[] = [];
    let cursor = 0;

    sorted.forEach((span, idx) => {
      if (
        span.startIndex < cursor ||
        span.startIndex < 0 ||
        span.endIndex > sourceText.length ||
        span.startIndex >= span.endIndex
      ) {
        return;
      }
      if (span.startIndex > cursor) {
        result.push({
          text: sourceText.slice(cursor, span.startIndex),
          occurrenceIndex: null,
        });
      }
      result.push({
        text: sourceText.slice(span.startIndex, span.endIndex),
        occurrenceIndex: idx,
      });
      cursor = span.endIndex;
    });

    if (cursor < sourceText.length) {
      result.push({
        text: sourceText.slice(cursor),
        occurrenceIndex: null,
      });
    }

    return result;
  }, [sourceText, activeHighlight]);

  const occurrenceCount = activeHighlight?.occurrences.length ?? 0;
  const activeIndex = activeHighlight?.activeOccurrenceIndex ?? 0;
  const activeSpan = activeHighlight?.occurrences[activeIndex];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2.5 rounded-t-xl">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Crosshair className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
          <span>Immutable Source Verification View</span>
        </div>

        {activeHighlight && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-800">
              {activeHighlight.label}
              {activeSpan
                ? ` · chars ${activeSpan.startIndex}–${activeSpan.endIndex}`
                : ''}
            </span>

            {occurrenceCount > 1 && (
              <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                <button
                  type="button"
                  onClick={() =>
                    onSelectOccurrence(
                      (activeIndex - 1 + occurrenceCount) % occurrenceCount
                    )
                  }
                  aria-label="Previous matching occurrence"
                  className="rounded p-0.5 hover:bg-slate-100"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span>
                  {activeIndex + 1} / {occurrenceCount}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onSelectOccurrence((activeIndex + 1) % occurrenceCount)
                  }
                  aria-label="Next matching occurrence"
                  className="rounded p-0.5 hover:bg-slate-100"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClearHighlight}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              <span>Clear Highlight</span>
            </button>
          </div>
        )}
      </div>

      <div
        data-testid="source-highlighter-body"
        className="max-h-[26rem] overflow-y-auto whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed text-slate-800 sm:text-[13px]"
      >
        {segments.map((segment, index) => {
          if (segment.occurrenceIndex === null || !activeHighlight) {
            return <span key={index}>{segment.text}</span>;
          }
          const isCurrent = segment.occurrenceIndex === activeIndex;
          return (
            <mark
              key={index}
              ref={isCurrent ? activeMarkRef : undefined}
              data-testid={isCurrent ? 'active-source-highlight' : 'source-highlight'}
              className={`rounded-sm px-0.5 py-0.5 font-semibold transition-colors ${getHighlightColors(
                activeHighlight.status,
                isCurrent
              )}`}
            >
              {segment.text}
            </mark>
          );
        })}
      </div>
    </div>
  );
}
