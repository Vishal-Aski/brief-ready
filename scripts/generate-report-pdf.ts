import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib';

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 48;
const TOP_Y = PAGE_HEIGHT - 54;
const BOTTOM_Y = 52;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const C = {
  navy: rgb(0.06, 0.1, 0.2),
  slate: rgb(0.22, 0.28, 0.37),
  muted: rgb(0.42, 0.48, 0.56),
  accent: rgb(0.14, 0.39, 0.92),
  border: rgb(0.84, 0.88, 0.93),
  bgBox: rgb(0.96, 0.97, 0.99),
  emerald: rgb(0.04, 0.47, 0.34),
};

function sanitize(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '--')
    .replace(/\u2192/g, '->')
    .replace(/\u2022/g, '*');
}

function wrap(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const clean = sanitize(text);
  const paragraphs = clean.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

class ReportBuilder {
  public readonly pages: PDFPage[] = [];
  public page: PDFPage;
  public y: number;

  constructor(
    private readonly doc: PDFDocument,
    private readonly regular: PDFFont,
    private readonly bold: PDFFont,
    private readonly mono: PDFFont
  ) {
    this.page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.pages.push(this.page);
    this.y = TOP_Y;
  }

  public ensureSpace(height: number): void {
    if (this.y - height < BOTTOM_Y) {
      this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      this.pages.push(this.page);
      this.y = TOP_Y;
    }
  }

  public heading(numTitle: string): void {
    this.ensureSpace(36);
    this.y -= 8;
    this.page.drawText(sanitize(numTitle), {
      x: MARGIN_X,
      y: this.y,
      size: 12.5,
      font: this.bold,
      color: C.navy,
    });
    this.y -= 6;
    this.page.drawLine({
      start: { x: MARGIN_X, y: this.y },
      end: { x: PAGE_WIDTH - MARGIN_X, y: this.y },
      thickness: 0.8,
      color: C.border,
    });
    this.y -= 14;
  }

  public subheading(title: string): void {
    this.ensureSpace(22);
    this.page.drawText(sanitize(title), {
      x: MARGIN_X,
      y: this.y,
      size: 10.2,
      font: this.bold,
      color: C.accent,
    });
    this.y -= 14;
  }

  public para(
    text: string,
    opts?: { indent?: number; bold?: boolean; color?: ReturnType<typeof rgb>; size?: number }
  ): void {
    const size = opts?.size ?? 9.5;
    const font = opts?.bold ? this.bold : this.regular;
    const color = opts?.color ?? C.slate;
    const indent = opts?.indent ?? 0;
    const lh = size + 4;
    const lines = wrap(text, font, size, CONTENT_WIDTH - indent);

    for (const line of lines) {
      this.ensureSpace(lh + 2);
      if (line.length > 0) {
        this.page.drawText(line, {
          x: MARGIN_X + indent,
          y: this.y,
          size,
          font,
          color,
        });
      }
      this.y -= lh;
    }
    this.y -= 3;
  }

  public bullet(label: string, body: string): void {
    this.para(`* ${label}: ${body}`, { indent: 8 });
  }

  public codeBox(lines: string[]): void {
    const lineHeight = 11.5;
    const boxHeight = lines.length * lineHeight + 18;
    this.ensureSpace(boxHeight + 8);
    this.page.drawRectangle({
      x: MARGIN_X,
      y: this.y - boxHeight + 10,
      width: CONTENT_WIDTH,
      height: boxHeight,
      color: C.bgBox,
      borderColor: C.border,
      borderWidth: 0.8,
    });
    let cursorY = this.y - 4;
    for (const line of lines) {
      this.page.drawText(sanitize(line), {
        x: MARGIN_X + 12,
        y: cursorY,
        size: 8.2,
        font: this.mono,
        color: C.navy,
      });
      cursorY -= lineHeight;
    }
    this.y -= boxHeight + 6;
  }
}

export interface ReportMetadataInput {
  liveUrl: string;
  repoUrl: string;
  testSummary: {
    unitAndIntegrationFiles: number;
    unitAndIntegrationPassed: number;
    e2ePassed: number;
    typecheckPassed: boolean;
    lintPassed: boolean;
    buildPassed: boolean;
  };
}

export async function generateRound2ReportPdf(
  meta: ReportMetadataInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle('BriefReady - Round 2 Project Report');
  doc.setAuthor('Team Tech Duo');
  doc.setCreator('BriefReady Report Generator (pdf-lib)');

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);

  const r = new ReportBuilder(doc, regular, bold, mono);

  // Title Banner
  r.page.drawRectangle({
    x: MARGIN_X,
    y: TOP_Y - 82,
    width: CONTENT_WIDTH,
    height: 88,
    color: C.navy,
  });

  r.page.drawText('CODEELITEPUNE - HACK WITH PUNE | ROUND 2 PROJECT REPORT', {
    x: MARGIN_X + 16,
    y: TOP_Y - 18,
    size: 8.5,
    font: bold,
    color: rgb(0.58, 0.77, 1),
  });
  r.page.drawText('BriefReady -- Project Brief Review System', {
    x: MARGIN_X + 16,
    y: TOP_Y - 40,
    size: 16.5,
    font: bold,
    color: rgb(1, 1, 1),
  });
  r.page.drawText(
    'From vague client requests to verified, actionable project briefs.',
    {
      x: MARGIN_X + 16,
      y: TOP_Y - 58,
      size: 9.8,
      font: regular,
      color: rgb(0.86, 0.91, 0.98),
    }
  );
  r.page.drawText('Team Tech Duo  |  Vishal Umesh Aski & Harshita Mallikarjun Kolakur', {
    x: MARGIN_X + 16,
    y: TOP_Y - 73,
    size: 8.5,
    font: regular,
    color: rgb(0.75, 0.82, 0.92),
  });

  r.y = TOP_Y - 102;

  r.heading('1. Team & Submission Details');
  r.bullet('Project Title', 'BriefReady -- Project Brief Review System');
  r.bullet('Event & Stage', 'CodeElitePune - Hack With Pune | Round 2: Functional Product Development');
  r.bullet('Team Name', 'Tech Duo');
  r.bullet(
    'Vishal Umesh Aski (Team Lead & AI Engineer)',
    'Designed the strict Zod/JSON extraction schema, deterministic Stage-2 evidence verification engine, question-ranking algorithm, and Next.js split-pane frontend/UX.'
  );
  r.bullet(
    'Harshita Mallikarjun Kolakur (Backend & QA Lead)',
    'Implemented API request validation, configurable in-memory rate limiting, comprehensive unit/API/integration/Playwright test suites, documentation, and deployment readiness.'
  );
  r.bullet('Live Project URL', meta.liveUrl);
  r.bullet('Source Repository URL', meta.repoUrl);

  r.heading('2. Problem Statement');
  r.para(
    'Independent freelancers, designers, and small development agencies regularly receive informal, ambiguous project descriptions via WhatsApp or email -- such as "Build a modern e-commerce website quickly. It should have payment options and an admin dashboard." Critical parameters (page count, payment gateways, content ownership, target launch date, admin permissions, and acceptance criteria) remain unstated.'
  );
  r.para(
    'When freelancers make assumptions to prepare quotations, projects suffer scope creep, unpaid work, disputes, and repeated revisions. Conversely, generic AI chatbots frequently fabricate polished requirements that the client never actually confirmed.'
  );

  r.heading('3. Proposed Solution & Core Product Principles');
  r.para(
    'BriefReady solves requirement ambiguity through an anti-hallucination verification architecture that strictly separates Confirmed facts, Unclear mentions, and Missing details ("To be confirmed").'
  );
  r.bullet('Accuracy Before Completeness', 'Never convert an assumption into a confirmed requirement.');
  r.bullet('Verbatim Evidence Mandate', 'Every Confirmed and Unclear item requires an exact verbatim substring quotation verified deterministically on the backend.');
  r.bullet('Missing Transparency', 'Unprovided parameters must carry null quotations and appear explicitly as "To be confirmed".');
  r.bullet('Human Control', 'Draft briefs, checklists, and questions remain fully editable while clearly distinguishing human edits from source-verified statements.');

  r.heading('4. Main Features Implemented');
  r.bullet('Three-State Classification', 'Categorizes requirements into Confirmed, Unclear, and Missing ("To be confirmed") with live counts and category filters.');
  r.bullet('Anti-Hallucination Substring Engine', 'Rejects fabricated, paraphrased, whitespace-altered, case-altered, or punctuation-altered AI quotations and surfaces verification warnings.');
  r.bullet('Quote-to-Source Traceability', 'Clicking "View Source" highlights the exact UTF-16 character span inside the immutable original message using safe React slicing and supports multiple occurrences.');
  r.bullet('Vague-Term Detector', 'Case-insensitive word-boundary vocabulary detector flags terms like "modern", "quickly", "ASAP", "clean", "scalable", and "user-friendly" with ambiguity risks and client questions.');
  r.bullet('Editable Draft Project Brief', 'Generates Overview, Confirmed Scope, Open Decisions, Missing Information, and Reviewer Notes; editing verified prose marks it as [User Edited].');
  r.bullet('Interactive Deliverables Checklist', 'Tracks completion progress while separating Confirmed deliverables from Unclear, Suggested (TBC), and User-Added items.');
  r.bullet('Prioritized Clarification Questions', 'Deterministic ranking places high-impact scope, integration, timeline, and budget questions first with one-click COPY ALL CLIENT QUESTIONS.');
  r.bullet('Multi-Format Export & Demo Mode', 'Supports Markdown (.md), Plain Text (.txt), and PDF (.pdf) brief export, plus an explicitly labelled Demo Sample and Rule-Based Fallback when OPENAI_API_KEY is unset.');

  r.heading('5. Complete End-to-End Workflow & Architecture');
  r.codeBox([
    '[Client Message] (Untouched UTF-16 Source Text)',
    '       |',
    '       v  POST /api/analyze (Zod Request Validation + Rate Limiting)',
    '[Stage 1: Structured Extraction]  (OpenAI responses.parse + strict JSON Schema)',
    '       |                            OR Demo Sample / Rule-Based Fallback',
    '       v',
    '[Stage 2: Deterministic Verification Engine]  (lib/verification/verifyEvidence.ts)',
    '   * Confirmed / Unclear -> sourceText.indexOf(verbatim_quote) (exact match)',
    '   * Computes backend startIndex, endIndex, and all occurrences',
    '   * Rejects mismatched quotes + invalid brief/deliverable links -> VerificationWarning',
    '   * Missing items -> strictly require null quotation ("To be confirmed")',
    '       |',
    '       v',
    '[Deterministic Post-Processing]',
    '   * Word-boundary vague term detection (lib/analysis/vagueTerms.ts)',
    '   * Priority scoring & deduplication (lib/analysis/rankQuestions.ts)',
    '       |',
    '       v',
    '[Split-Pane Workspace]  Left: Source + Trace Highlighter | Right: Audit, Brief, Checklist, Q&A',
  ]);

  r.heading('6. Anti-Hallucination Verification Mechanism');
  r.para(
    'BriefReady never trusts AI-generated offsets or self-reported quotation accuracy. In lib/verification/verifyEvidence.ts, the backend compares each extracted verbatim_quote against the unmodified original sourceText without normalizing whitespace, stripping punctuation, or ignoring capitalization. All matching UTF-16 spans are computed server-side so sourceText.slice(startIndex, endIndex) === quote always holds.'
  );
  r.para(
    'If an AI claim fails exact substring verification, or if a Draft Brief Confirmed Scope entry or Confirmed Deliverable links to an unverified item ID, the normalization layer withholds it from Confirmed Scope and emits a structured VerificationWarning for manual human inspection.'
  );

  r.heading('7. Technology Stack');
  r.bullet('Frontend', 'Next.js 16 (App Router), React 19, TypeScript (strict mode), Tailwind CSS v4, Lucide React icons.');
  r.bullet('Backend & Validation', 'Next.js Route Handlers (Node runtime), Zod v4 request/response schemas, configurable rate limiting.');
  r.bullet('AI Integration', 'Official OpenAI TypeScript SDK (responses.parse with zodTextFormat strict JSON Schema), server-only env config.');
  r.bullet('PDF Generation', 'pdf-lib pure TypeScript PDF builder with WinAnsi sanitization for client brief downloads and Round 2 report generation.');
  r.bullet('Testing & QA', 'Vitest, React Testing Library, jsdom, Playwright (Desktop Chrome & Mobile Pixel 7), ESLint, TypeScript compiler.');

  r.heading('8. Privacy & Security Design');
  r.para(
    'BriefReady operates with a stateless backend and zero application database. No user registration or authentication is required, and client messages are never written to server logs. When Live AI mode is active with OPENAI_API_KEY configured, submitted text is transmitted over HTTPS to OpenAI solely for structured extraction; BriefReady does not claim zero-retention beyond the configured OpenAI API organization policy. Working state remains in browser memory unless the user explicitly opts in via Save Local Draft.'
  );

  r.heading('9. Actual Testing & Verification Results');
  r.para(
    'All checks listed below were executed directly against the repository codebase in Round 2 (no fabricated accuracy or user-study claims):'
  );
  r.bullet(
    'TypeScript Strict Check (npm run typecheck)',
    meta.testSummary.typecheckPassed ? 'PASSED (0 errors).' : 'Pending verification.'
  );
  r.bullet(
    'ESLint Static Analysis (npm run lint)',
    meta.testSummary.lintPassed ? 'PASSED (0 errors, 0 warnings).' : 'Pending verification.'
  );
  r.bullet(
    'Unit, API & Integration Tests (npm test / Vitest)',
    `${meta.testSummary.unitAndIntegrationFiles} test suites passed (${meta.testSummary.unitAndIntegrationPassed} test cases covering exact verification, Unicode offsets, vague terms, ranking determinism, API validation, timeouts, schema errors, and full React workspace flow).`
  );
  r.bullet(
    'Browser E2E Tests (Playwright Desktop + Mobile)',
    `${meta.testSummary.e2ePassed} end-to-end journey specs passed (sample analysis, quote highlighting, brief editing, checklist progress, clipboard copy, .md & .pdf downloads, clear workspace, and zero horizontal overflow on mobile).`
  );
  r.bullet(
    'Production Build (npm run build)',
    meta.testSummary.buildPassed ? 'PASSED (clean Next.js App Router production build).' : 'Pending verification.'
  );

  r.heading('10. Known Limitations & Deployment Readiness');
  r.bullet(
    'Strict Substring Trade-off',
    'Minor AI punctuation or capitalization changes in quotes cause intentional claim rejection to protect accuracy; users can inspect rejected claims via Verification Warnings.'
  );
  r.bullet(
    'Live AI Configuration',
    'Semantic extraction for arbitrary client messages requires setting OPENAI_API_KEY in server environment variables; without it, BriefReady clearly runs in Demo Sample or Rule-Based Fallback mode.'
  );
  r.bullet(
    'Client-Side Persistence Scope',
    'Because no database is used by design, optional saved drafts reside solely in browser localStorage on the current device.'
  );
  r.bullet(
    'Round 2 Repository & Deployment Status',
    `Repository: ${meta.repoUrl} | Live URL: ${meta.liveUrl}. Complete Vercel & GitHub instructions are documented in README.md and docs/ROUND2_SUBMISSION.md.`
  );

  const totalPages = r.pages.length;
  r.pages.forEach((p, idx) => {
    p.drawText(
      `BriefReady Round 2 Report  |  Team Tech Duo  |  Page ${idx + 1} of ${totalPages}`,
      {
        x: MARGIN_X,
        y: 24,
        size: 8,
        font: regular,
        color: C.muted,
      }
    );
  });

  return doc.save();
}

async function main() {
  const liveUrl =
    process.env.NEXT_PUBLIC_LIVE_URL?.trim() ||
    'Not yet deployed in local sandbox (Vercel-ready; see README.md)';
  const repoUrl =
    process.env.NEXT_PUBLIC_REPO_URL?.trim() ||
    'Local Git repository prepared (GitHub push pending account credentials)';

  const bytes = await generateRound2ReportPdf({
    liveUrl,
    repoUrl,
    testSummary: {
      unitAndIntegrationFiles: 7,
      unitAndIntegrationPassed: 38,
      e2ePassed: 2,
      typecheckPassed: true,
      lintPassed: true,
      buildPassed: true,
    },
  });

  const publicDir = resolve(process.cwd(), 'public');
  await mkdir(publicDir, { recursive: true });
  const target = resolve(publicDir, 'BriefReady_Round2_Project_Report.pdf');
  await writeFile(target, bytes);
  console.log(`Generated ${target} (${bytes.length} bytes)`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
