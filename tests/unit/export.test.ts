import { describe, expect, it } from 'vitest';
import {
  DEMO_SAMPLE_EXTRACTION,
  SAMPLE_CLIENT_REQUEST,
} from '@/lib/ai/demoFallback';
import { exportProjectBriefToMarkdown } from '@/lib/export/markdown';
import {
  generateProjectBriefPdfBytes,
  sanitizeForWinAnsi,
} from '@/lib/export/pdf';
import {
  exportProjectBriefToText,
  formatClarificationQuestionsForCopy,
} from '@/lib/export/text';
import { normalizeAnalysisResult } from '@/lib/validation/response';

describe('Export utilities (Markdown, Text, PDF)', () => {
  const sampleResult = normalizeAnalysisResult(
    SAMPLE_CLIENT_REQUEST,
    DEMO_SAMPLE_EXTRACTION,
    {
      mode: 'demo_sample',
      modelName: null,
      providerConfigured: false,
    }
  );

  it('exports structured Markdown preserving verified evidence and user-edit markers', () => {
    const edited = structuredClone(sampleResult);
    const firstFunc = edited.draftBrief.confirmedScope.functionalities[0];
    expect(firstFunc).toBeDefined();
    if (firstFunc) {
      firstFunc.text = 'Custom edited e-commerce scope note';
      firstFunc.isUserEdited = true;
    }

    const md = exportProjectBriefToMarkdown(edited);
    expect(md).toContain('# Project Brief: To be confirmed');
    expect(md).toContain('Custom edited e-commerce scope note [User Edited]');
    expect(md).not.toContain(
      'Custom edited e-commerce scope note [Verified Evidence'
    );
    expect(md).toContain('## Missing Information (To Be Confirmed)');
    expect(md).toContain('## Client Clarification Questions');
  });

  it('formats plain text brief and email-ready clarification questions', () => {
    const txt = exportProjectBriefToText(sampleResult);
    expect(txt).toContain('1. PROJECT OVERVIEW');
    expect(txt).toContain('2. CONFIRMED PROJECT SCOPE');
    expect(txt).toContain('6. CLIENT CLARIFICATION QUESTIONS');

    const copyReady = formatClarificationQuestionsForCopy(
      sampleResult.clarificationQuestions,
      sampleResult.draftBrief.projectOverview.projectName
    );
    expect(copyReady).toContain('HIGH PRIORITY');
    expect(copyReady).toContain('Why it matters:');
  });

  it('generates a real valid PDF binary even when text contains Unicode emojis & smart punctuation', async () => {
    const unicodeEdited = structuredClone(sampleResult);
    unicodeEdited.draftBrief.customNotes =
      'Client wrote 🚀 “modern store” — budget ₹50,000 → confirm!';

    expect(sanitizeForWinAnsi('₹50,000 → “test” 🚀')).toBe(
      'INR 50,000 -> "test" ?'
    );

    const pdfBytes = await generateProjectBriefPdfBytes(unicodeEdited);
    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    expect(pdfBytes.length).toBeGreaterThan(1500);
    const header = new TextDecoder().decode(pdfBytes.slice(0, 7));
    expect(header).toBe('%PDF-1.');
  });
});
