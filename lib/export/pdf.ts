import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import {
  CATEGORY_LABELS,
  type BriefEntry,
  type NormalizedAnalysisResult,
} from '@/lib/types';

const PAGE_WIDTH = 595.28; // A4 width in points
const PAGE_HEIGHT = 841.89; // A4 height in points
const MARGIN_X = 48;
const TOP_Y = PAGE_HEIGHT - 56;
const BOTTOM_Y = 54;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const COLORS = {
  navy: rgb(0.08, 0.13, 0.24),
  slate: rgb(0.28, 0.34, 0.43),
  muted: rgb(0.45, 0.51, 0.59),
  accent: rgb(0.15, 0.39, 0.92),
  border: rgb(0.86, 0.89, 0.94),
  bgSubtle: rgb(0.96, 0.97, 0.99),
  emerald: rgb(0.04, 0.47, 0.34),
  amber: rgb(0.71, 0.33, 0.04),
  white: rgb(1, 1, 1),
};

/**
 * Standard Helvetica uses WinAnsi (CP1252). Normalize common punctuation and strip unsupported glyphs
 * so arbitrary client input (emojis, smart dashes, arrows, non-Latin scripts) never breaks PDF export.
 */
export function sanitizeForWinAnsi(input: string): string {
  const normalized = input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '--')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '*')
    .replace(/\u2192/g, '->')
    .replace(/\u2713|\u2714/g, '[x]')
    .replace(/\u20B9/g, 'INR ')
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, '  ');

  let out = '';
  for (const ch of normalized) {
    const code = ch.codePointAt(0) ?? 32;
    if (
      ch === '\n' ||
      (code >= 32 && code <= 126) ||
      (code >= 160 && code <= 255)
    ) {
      out += ch;
    } else {
      out += '?';
    }
  }
  return out;
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const safe = sanitizeForWinAnsi(text);
  const paragraphs = safe.split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const width = font.widthOfTextAtSize(testLine, fontSize);
      if (width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          // Break single excessively long token
          let chunk = '';
          for (const char of word) {
            if (font.widthOfTextAtSize(chunk + char, fontSize) <= maxWidth) {
              chunk += char;
            } else {
              if (chunk) lines.push(chunk);
              chunk = char;
            }
          }
          currentLine = chunk;
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

class PdfCursor {
  public page: PDFPage;
  public y: number;
  public readonly pages: PDFPage[] = [];

  constructor(
    private readonly doc: PDFDocument,
    private readonly regular: PDFFont,
    private readonly bold: PDFFont
  ) {
    this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.pages.push(this.page);
    this.y = TOP_Y;
  }

  public ensureSpace(neededHeight: number): void {
    if (this.y - neededHeight < BOTTOM_Y) {
      this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      this.pages.push(this.page);
      this.y = TOP_Y;
    }
  }

  public drawSectionHeader(title: string): void {
    this.ensureSpace(34);
    this.y -= 8;
    this.page.drawText(sanitizeForWinAnsi(title), {
      x: MARGIN_X,
      y: this.y,
      size: 12,
      font: this.bold,
      color: COLORS.navy,
    });
    this.y -= 6;
    this.page.drawLine({
      start: { x: MARGIN_X, y: this.y },
      end: { x: PAGE_WIDTH - MARGIN_X, y: this.y },
      thickness: 0.75,
      color: COLORS.border,
    });
    this.y -= 14;
  }

  public drawSubheading(title: string): void {
    this.ensureSpace(20);
    this.page.drawText(sanitizeForWinAnsi(title), {
      x: MARGIN_X,
      y: this.y,
      size: 10,
      font: this.bold,
      color: COLORS.accent,
    });
    this.y -= 14;
  }

  public drawParagraph(
    text: string,
    options?: {
      fontSize?: number;
      bold?: boolean;
      color?: ReturnType<typeof rgb>;
      indent?: number;
      lineGap?: number;
    }
  ): void {
    const fontSize = options?.fontSize ?? 9.5;
    const font = options?.bold ? this.bold : this.regular;
    const color = options?.color ?? COLORS.slate;
    const indent = options?.indent ?? 0;
    const lineHeight = fontSize + (options?.lineGap ?? 4);

    const lines = wrapText(text, font, fontSize, CONTENT_WIDTH - indent);
    for (const line of lines) {
      this.ensureSpace(lineHeight + 2);
      if (line.length > 0) {
        this.page.drawText(line, {
          x: MARGIN_X + indent,
          y: this.y,
          size: fontSize,
          font,
          color,
        });
      }
      this.y -= lineHeight;
    }
    this.y -= 2;
  }

  public drawKeyValue(label: string, value: string): void {
    this.drawParagraph(`${label}: ${value}`, {
      fontSize: 9.5,
      color: COLORS.navy,
    });
  }
}

function formatScopeBullet(entry: BriefEntry): string {
  const provenance = entry.isUserEdited
    ? '[User Edited]'
    : entry.evidenceQuote
      ? `[Verified Quote: "${entry.evidenceQuote}"]`
      : '[To be confirmed]';
  return `* ${entry.text} ${provenance}`;
}

export async function generateProjectBriefPdfBytes(
  result: NormalizedAnalysisResult
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(
    sanitizeForWinAnsi(
      `BriefReady Project Brief - ${result.draftBrief.projectOverview.projectName}`
    )
  );
  doc.setCreator('BriefReady - Project Brief Review System');

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const cursor = new PdfCursor(doc, regular, bold);

  // Header Banner
  cursor.page.drawRectangle({
    x: MARGIN_X,
    y: TOP_Y - 52,
    width: CONTENT_WIDTH,
    height: 58,
    color: COLORS.bgSubtle,
    borderColor: COLORS.border,
    borderWidth: 1,
  });

  cursor.page.drawText('BriefReady -- Verified Project Brief', {
    x: MARGIN_X + 14,
    y: TOP_Y - 18,
    size: 15,
    font: bold,
    color: COLORS.navy,
  });
  cursor.page.drawText(
    sanitizeForWinAnsi(
      `Mode: ${result.metadata.modeLabel}  |  Confirmed: ${result.metadata.counts.confirmed}  |  Unclear: ${result.metadata.counts.unclear}  |  Missing: ${result.metadata.counts.missing}`
    ),
    {
      x: MARGIN_X + 14,
      y: TOP_Y - 38,
      size: 8.5,
      font: regular,
      color: COLORS.muted,
    }
  );
  cursor.y = TOP_Y - 70;

  const overview = result.draftBrief.projectOverview;
  cursor.drawSectionHeader('1. Project Overview');
  cursor.drawKeyValue(
    'Project Name',
    `${overview.projectName}${overview.isUserEdited.projectName ? ' (User Edited)' : ''}`
  );
  cursor.drawKeyValue(
    'Project Objective',
    `${overview.projectObjective}${overview.isUserEdited.projectObjective ? ' (User Edited)' : ''}`
  );
  cursor.drawKeyValue(
    'Project Summary',
    `${overview.projectSummary}${overview.isUserEdited.projectSummary ? ' (User Edited)' : ''}`
  );
  cursor.drawKeyValue(
    'Target Audience',
    `${overview.targetAudience}${overview.isUserEdited.targetAudience ? ' (User Edited)' : ''}`
  );
  cursor.drawKeyValue(
    'Platform',
    `${overview.platform}${overview.isUserEdited.platform ? ' (User Edited)' : ''}`
  );

  cursor.drawSectionHeader('2. Confirmed Project Scope');
  const scopeGroups: Array<{ title: string; items: BriefEntry[] }> = [
    {
      title: 'Confirmed Functionalities',
      items: result.draftBrief.confirmedScope.functionalities,
    },
    {
      title: 'Confirmed Design Requirements',
      items: result.draftBrief.confirmedScope.designRequirements,
    },
    {
      title: 'Confirmed Technical Requirements',
      items: result.draftBrief.confirmedScope.technicalRequirements,
    },
    {
      title: 'Confirmed Deliverables',
      items: result.draftBrief.confirmedScope.deliverables,
    },
  ];
  for (const group of scopeGroups) {
    cursor.drawSubheading(group.title);
    if (group.items.length === 0) {
      cursor.drawParagraph('* To be confirmed', {
        indent: 8,
        color: COLORS.muted,
      });
    } else {
      for (const item of group.items) {
        cursor.drawParagraph(formatScopeBullet(item), {
          indent: 8,
          color: COLORS.emerald,
        });
      }
    }
  }

  cursor.drawSectionHeader('3. Open Decisions (Unclear Requirements)');
  if (result.draftBrief.openDecisions.length === 0) {
    cursor.drawParagraph('No open decisions identified.', {
      color: COLORS.muted,
    });
  } else {
    for (const decision of result.draftBrief.openDecisions) {
      const origin = decision.isUserEdited
        ? '[User Edited]'
        : `[Quote: "${decision.evidenceQuote}"]`;
      cursor.drawParagraph(`* ${decision.statement} ${origin}`, {
        indent: 8,
        color: COLORS.amber,
      });
      cursor.drawParagraph(
        `Required decision: ${decision.requiredDecision}`,
        { indent: 18, fontSize: 9 }
      );
    }
  }

  cursor.drawSectionHeader('4. Missing Information (To Be Confirmed)');
  if (result.draftBrief.missingInformation.length === 0) {
    cursor.drawParagraph('No missing parameters identified.', {
      color: COLORS.muted,
    });
  } else {
    for (const missing of result.draftBrief.missingInformation) {
      cursor.drawParagraph(
        `* ${missing.label} (${CATEGORY_LABELS[missing.category]}): ${missing.value}`,
        { indent: 8, color: COLORS.navy }
      );
    }
  }

  cursor.drawSectionHeader('5. Deliverables Checklist');
  if (result.deliverables.length === 0) {
    cursor.drawParagraph('To be confirmed.', { color: COLORS.muted });
  } else {
    for (const deliv of result.deliverables) {
      const mark = deliv.completed ? '[x]' : '[ ]';
      cursor.drawParagraph(
        `${mark} ${deliv.name} [${deliv.scopeGroup.toUpperCase()}]: ${deliv.description}`,
        { indent: 6 }
      );
      if (deliv.userNotes.trim()) {
        cursor.drawParagraph(`Note: ${deliv.userNotes.trim()}`, {
          indent: 18,
          fontSize: 8.5,
          color: COLORS.muted,
        });
      }
    }
  }

  cursor.drawSectionHeader('6. Prioritized Client Clarification Questions');
  if (result.clarificationQuestions.length === 0) {
    cursor.drawParagraph('No clarification questions.', {
      color: COLORS.muted,
    });
  } else {
    result.clarificationQuestions.forEach((q, idx) => {
      cursor.drawParagraph(
        `${idx + 1}. [${q.priority.toUpperCase()}] ${q.question}`,
        { indent: 4, bold: true, color: COLORS.navy }
      );
      cursor.drawParagraph(`Why it matters: ${q.whyItMatters}`, {
        indent: 16,
        fontSize: 8.5,
        color: COLORS.muted,
      });
    });
  }

  if (result.draftBrief.customNotes.trim()) {
    cursor.drawSectionHeader('7. Reviewer Notes');
    cursor.drawParagraph(result.draftBrief.customNotes.trim(), { indent: 4 });
  }

  // Page numbers footer
  const totalPages = cursor.pages.length;
  cursor.pages.forEach((page, index) => {
    page.drawText(
      `BriefReady Evidence-Verified Brief  |  Page ${index + 1} of ${totalPages}`,
      {
        x: MARGIN_X,
        y: 28,
        size: 8,
        font: regular,
        color: COLORS.muted,
      }
    );
  });

  return doc.save();
}

export function triggerFileDownload(
  content: string | Uint8Array,
  filename: string,
  mimeType: string
): void {
  const blobPart: BlobPart =
    typeof content === 'string'
      ? content
      : new Uint8Array(content).buffer;
  const blob = new Blob([blobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
