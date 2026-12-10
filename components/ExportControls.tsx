'use client';

import { useState } from 'react';
import { Download, FileCode2, FileText, Loader2 } from 'lucide-react';
import { exportProjectBriefToMarkdown } from '@/lib/export/markdown';
import { exportProjectBriefToText } from '@/lib/export/text';
import {
  generateProjectBriefPdfBytes,
  triggerFileDownload,
} from '@/lib/export/pdf';
import type { NormalizedAnalysisResult } from '@/lib/types';

interface ExportControlsProps {
  result: NormalizedAnalysisResult;
}

export function ExportControls({ result }: ExportControlsProps) {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [exportStatus, setExportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileSlug =
    result.draftBrief.projectOverview.projectName !== 'To be confirmed'
      ? result.draftBrief.projectOverview.projectName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'project-brief'
      : 'briefready-project-brief';

  const handleExportMarkdown = () => {
    try {
      const md = exportProjectBriefToMarkdown(result);
      triggerFileDownload(md, `${fileSlug}.md`, 'text/markdown;charset=utf-8');
      setExportStatus({
        type: 'success',
        message: 'Downloaded Markdown brief (.md).',
      });
    } catch {
      setExportStatus({
        type: 'error',
        message: 'Unable to download Markdown file in this browser.',
      });
    }
  };

  const handleExportText = () => {
    try {
      const txt = exportProjectBriefToText(result);
      triggerFileDownload(txt, `${fileSlug}.txt`, 'text/plain;charset=utf-8');
      setExportStatus({
        type: 'success',
        message: 'Downloaded plain text brief (.txt).',
      });
    } catch {
      setExportStatus({
        type: 'error',
        message: 'Unable to download text file in this browser.',
      });
    }
  };

  const handleExportPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setExportStatus(null);
    try {
      const pdfBytes = await generateProjectBriefPdfBytes(result);
      triggerFileDownload(pdfBytes, `${fileSlug}.pdf`, 'application/pdf');
      setExportStatus({
        type: 'success',
        message: 'Generated and downloaded verified PDF brief (.pdf).',
      });
    } catch {
      setExportStatus({
        type: 'error',
        message:
          'PDF generation failed. Try Markdown or Plain Text export as an alternative.',
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-2xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-700">
          Export Brief:
        </span>

        <button
          type="button"
          onClick={handleExportMarkdown}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <FileCode2 className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
          <span>Markdown (.md)</span>
        </button>

        <button
          type="button"
          onClick={handleExportText}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <FileText className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
          <span>Plain Text (.txt)</span>
        </button>

        <button
          type="button"
          onClick={handleExportPdf}
          disabled={isGeneratingPdf}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
        >
          {isGeneratingPdf ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{isGeneratingPdf ? 'Building PDF...' : 'Export PDF'}</span>
        </button>
      </div>

      {exportStatus && (
        <span
          role="status"
          className={`text-xs font-medium ${
            exportStatus.type === 'error'
              ? 'text-red-700'
              : 'text-emerald-700'
          }`}
        >
          {exportStatus.message}
        </span>
      )}
    </div>
  );
}
