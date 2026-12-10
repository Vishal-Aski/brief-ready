import type {
  EvidenceSpan,
  VagueTermCategory,
  VagueTermFinding,
} from '@/lib/types';
import { verifyExactPhrasePresence } from '@/lib/verification/verifyEvidence';

interface VagueVocabularyRule {
  canonicalTerm: string;
  aliases?: string[];
  category: VagueTermCategory;
  explanation: string;
  riskNote: string;
  suggestedQuestion: string;
}

const VAGUE_VOCABULARY: VagueVocabularyRule[] = [
  {
    canonicalTerm: 'modern',
    category: 'aesthetic',
    explanation:
      '"Modern" is subjective and can mean minimalist SaaS, editorial, bold dark-mode, or animated storefront styles.',
    riskNote:
      'Visual direction mismatches frequently cause expensive design rework after mockups are delivered.',
    suggestedQuestion:
      'What 2-3 reference websites or brand styles best represent the "modern" look you expect?',
  },
  {
    canonicalTerm: 'simple',
    category: 'usability',
    explanation:
      '"Simple" does not specify how many steps, fields, or features should be included or omitted.',
    riskNote:
      'Different expectations of simplicity can hide complex workflow or role requirements.',
    suggestedQuestion:
      'Which specific user actions need to remain simple, and are any advanced workflows excluded from phase one?',
  },
  {
    canonicalTerm: 'clean',
    category: 'aesthetic',
    explanation:
      '"Clean" describes a broad visual preference without layout density, typography, or component guidelines.',
    riskNote:
      'Subjective layout feedback during review can delay sign-off.',
    suggestedQuestion:
      'Do you have existing brand guidelines, color palettes, or clean layout examples you want us to follow?',
  },
  {
    canonicalTerm: 'attractive',
    category: 'aesthetic',
    explanation:
      '"Attractive" is an aesthetic judgment without measurable visual criteria.',
    riskNote:
      'Acceptance becomes subjective without agreed design references or a moodboard.',
    suggestedQuestion:
      'What visual references or competitor sites do you consider attractive for your target audience?',
  },
  {
    canonicalTerm: 'professional',
    category: 'aesthetic',
    explanation:
      '"Professional" varies widely across industries (e.g., corporate finance vs. creative studio vs. consumer e-commerce).',
    riskNote:
      'Tone, copywriting, and UI polish expectations may diverge during QA.',
    suggestedQuestion:
      'What tone and industry benchmarks define a "professional" presentation for your brand?',
  },
  {
    canonicalTerm: 'user-friendly',
    aliases: ['user friendly'],
    category: 'usability',
    explanation:
      '"User-friendly" does not specify target user personas, accessibility standards, or key task-completion flows.',
    riskNote:
      'Unclear usability goals make acceptance testing and accessibility compliance ambiguous.',
    suggestedQuestion:
      'Who are your primary users, and are there specific accessibility targets (e.g., WCAG AA) or UX flows required?',
  },
  {
    canonicalTerm: 'easy to use',
    category: 'usability',
    explanation:
      '"Easy to use" is subjective and depends on user familiarity and workflow complexity.',
    riskNote:
      'Admin or customer training assumptions may conflict with actual onboarding needs.',
    suggestedQuestion:
      'Which tasks must a first-time user or admin complete without training, and what onboarding support is expected?',
  },
  {
    canonicalTerm: 'fast',
    category: 'timeline',
    explanation:
      '"Fast" could refer either to page load speed/performance SLAs or to a compressed project delivery schedule.',
    riskNote:
      'Ambiguity between delivery speed and runtime performance creates estimation and SLA disputes.',
    suggestedQuestion:
      'Does "fast" refer to the delivery timeline, page load performance targets, or both — and what are the exact targets?',
  },
  {
    canonicalTerm: 'quickly',
    category: 'timeline',
    explanation:
      '"Quickly" expresses urgency without defining a concrete launch date, sprint duration, or milestone schedule.',
    riskNote:
      'Delivery expectations can clash sharply when client and developer interpret "quickly" differently.',
    suggestedQuestion:
      'What is your target launch date or milestone schedule, and are there hard business deadlines?',
  },
  {
    canonicalTerm: 'quick',
    category: 'timeline',
    explanation:
      '"Quick" implies a short turnaround without specifying hours, days, or phase boundaries.',
    riskNote:
      'Rush timelines without scope locks often lead to burnout or unpriced overtime.',
    suggestedQuestion:
      'What exact turnaround window are you targeting, and which features are mandatory for the initial release?',
  },
  {
    canonicalTerm: 'asap',
    category: 'timeline',
    explanation:
      '"ASAP" is an unquantified urgency phrase rather than an actionable calendar deadline.',
    riskNote:
      'The delivery deadline is subjective and may create conflicting expectations.',
    suggestedQuestion:
      'What is the exact expected delivery date, and are there any important interim milestones?',
  },
  {
    canonicalTerm: 'soon',
    category: 'timeline',
    explanation:
      '"Soon" provides no calendar anchor for planning, resource allocation, or sign-off windows.',
    riskNote:
      'Project scheduling and dependency deadlines remain unanchored.',
    suggestedQuestion:
      'Which specific week or date do you need this delivered by?',
  },
  {
    canonicalTerm: 'high quality',
    aliases: ['high-quality'],
    category: 'technical',
    explanation:
      '"High quality" lacks measurable engineering, design, testing, or content standards.',
    riskNote:
      'Without explicit acceptance criteria, quality sign-off remains open-ended.',
    suggestedQuestion:
      'What quality criteria matter most for sign-off (automated tests, Lighthouse scores, browser support, or QA checklist)?',
  },
  {
    canonicalTerm: 'scalable',
    category: 'technical',
    explanation:
      '"Scalable" does not quantify expected concurrent users, catalog size, or traffic growth targets.',
    riskNote:
      'Over-engineering or under-sizing infrastructure can drastically alter architecture and budget.',
    suggestedQuestion:
      'What expected traffic volume, concurrent users, and catalog/data size must the system support at launch and in year one?',
  },
  {
    canonicalTerm: 'secure',
    category: 'technical',
    explanation:
      '"Secure" does not specify authentication standards, compliance frameworks (PCI-DSS, GDPR), or audit requirements.',
    riskNote:
      'Security compliance scope can require specialized architecture, penetration testing, or legal review.',
    suggestedQuestion:
      'Are there specific security standards, compliance regulations (e.g., GDPR, PCI-DSS), or authentication rules required?',
  },
  {
    canonicalTerm: 'responsive',
    category: 'design' in ({} as Record<string, never>) ? 'aesthetic' : 'aesthetic',
    explanation:
      '"Responsive" usually implies mobile and desktop support, but target breakpoints and tablet/mobile-first priorities are undefined.',
    riskNote:
      'Device-specific bugs or unexpected mobile layout variations can trigger late revision cycles.',
    suggestedQuestion:
      'Which devices, screen sizes, and browsers must be tested and prioritized as part of acceptance criteria?',
  },
  {
    canonicalTerm: 'affordable',
    category: 'budget',
    explanation:
      '"Affordable" gives no numeric budget range or cost ceiling for tooling, licensing, or development.',
    riskNote:
      'Quoting without a shared budget range wastes discovery effort and risks misalignment on third-party fees.',
    suggestedQuestion:
      'What budget range have you allocated for initial development and ongoing hosting/third-party service fees?',
  },
  {
    canonicalTerm: 'beautiful',
    category: 'aesthetic',
    explanation:
      '"Beautiful" is purely subjective and cannot be verified objectively without visual references.',
    riskNote:
      'Unlimited visual revisions may occur if aesthetic criteria are not anchored upfront.',
    suggestedQuestion:
      'Can you share examples of designs or brands whose aesthetic matches what you envision?',
  },
  {
    canonicalTerm: 'basic',
    category: 'scope',
    explanation:
      '"Basic" leaves out exactly which sub-features are included versus excluded.',
    riskNote:
      'A "basic" admin panel or feature often hides unspoken expectations like exports, roles, or analytics.',
    suggestedQuestion:
      'Which exact core capabilities must be included in the "basic" scope, and what can wait for later phases?',
  },
  {
    canonicalTerm: 'etc',
    category: 'scope',
    explanation:
      '"Etc." implies additional unnamed requirements that were never enumerated.',
    riskNote:
      'Open-ended lists create scope creep when omitted items are later treated as implied deliverables.',
    suggestedQuestion:
      'Could you list every remaining item covered by "etc." so we can include or exclude each explicitly?',
  },
  {
    canonicalTerm: 'and more',
    category: 'scope',
    explanation:
      '"And more" signals unstated scope items beyond those explicitly mentioned.',
    riskNote:
      'Unbounded scope phrases cannot be accurately estimated or bounded in a fixed-price contract.',
    suggestedQuestion:
      'What specific additional features or pages are included in "and more"?',
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface PatternEntry {
  phrase: string;
  rule: VagueVocabularyRule;
}

const SORTED_PATTERNS: PatternEntry[] = VAGUE_VOCABULARY.flatMap((rule) => {
  const phrases = [rule.canonicalTerm, ...(rule.aliases ?? [])];
  return phrases.map((phrase) => ({ phrase, rule }));
}).sort((a, b) => b.phrase.length - a.phrase.length);

function spansOverlap(a: EvidenceSpan, b: EvidenceSpan): boolean {
  return a.startIndex < b.endIndex && b.startIndex < a.endIndex;
}

/**
 * Deterministic case-insensitive word-boundary vague-term detector.
 * Only reports phrases that literally exist as exact substrings in `sourceText`.
 */
export function detectVagueTerms(sourceText: string): VagueTermFinding[] {
  if (!sourceText || sourceText.trim().length === 0) {
    return [];
  }

  const occupiedSpans: EvidenceSpan[] = [];
  const findingsByCanonical = new Map<string, VagueTermFinding>();

  for (const { phrase, rule } of SORTED_PATTERNS) {
    const pattern = new RegExp(
      `(?<![A-Za-z0-9_])${escapeRegex(phrase)}(?![A-Za-z0-9_])`,
      'gi'
    );

    let match: RegExpExecArray | null;
    while ((match = pattern.exec(sourceText)) !== null) {
      const matchedText = match[0];
      const startIndex = match.index;
      const endIndex = startIndex + matchedText.length;
      const span: EvidenceSpan = { startIndex, endIndex };

      if (occupiedSpans.some((existing) => spansOverlap(existing, span))) {
        continue;
      }

      occupiedSpans.push(span);

      const existingFinding = findingsByCanonical.get(rule.canonicalTerm);
      if (existingFinding) {
        existingFinding.occurrences.push(span);
      } else {
        findingsByCanonical.set(rule.canonicalTerm, {
          id: `VT-${String(findingsByCanonical.size + 1).padStart(3, '0')}`,
          term: matchedText,
          canonicalTerm: rule.canonicalTerm,
          category: rule.category,
          explanation: rule.explanation,
          riskNote: rule.riskNote,
          suggestedQuestion: rule.suggestedQuestion,
          startIndex,
          endIndex,
          occurrences: [span],
          detectionSource: 'deterministic_vocabulary',
        });
      }
    }
  }

  return Array.from(findingsByCanonical.values()).sort(
    (a, b) => a.startIndex - b.startIndex
  );
}

export interface RawAiVagueTerm {
  term: string;
  risk_note: string;
  client_question: string;
}

/**
 * Merges deterministic vocabulary findings with AI-suggested vague terms.
 * Every AI-suggested vague term MUST pass exact substring verification against `sourceText`.
 */
export function mergeVerifiedVagueTerms(
  sourceText: string,
  deterministicFindings: VagueTermFinding[],
  aiSuggestions: RawAiVagueTerm[]
): VagueTermFinding[] {
  const merged = [...deterministicFindings];
  const seenNormalized = new Set(
    merged.map((item) => item.canonicalTerm.toLowerCase())
  );

  for (const suggestion of aiSuggestions) {
    const trimmed = suggestion.term.trim();
    if (!trimmed) {
      continue;
    }

    const normalized = trimmed.toLowerCase();
    if (
      seenNormalized.has(normalized) ||
      merged.some((item) => item.term.toLowerCase() === normalized)
    ) {
      continue;
    }

    // Verify exact substring presence without modifying the suggestion
    const occurrences = verifyExactPhrasePresence(sourceText, suggestion.term);
    const firstMatch = occurrences[0];
    if (!firstMatch) {
      // Unverified AI vague term is silently excluded to guarantee zero hallucinated claims
      continue;
    }

    seenNormalized.add(normalized);
    merged.push({
      id: `VT-${String(merged.length + 1).padStart(3, '0')}`,
      term: suggestion.term,
      canonicalTerm: normalized,
      category: 'scope',
      explanation: `"${suggestion.term}" leaves important scope, implementation, or acceptance parameters open to interpretation.`,
      riskNote: suggestion.risk_note,
      suggestedQuestion: suggestion.client_question,
      startIndex: firstMatch.startIndex,
      endIndex: firstMatch.endIndex,
      occurrences,
      detectionSource: 'ai_verified',
    });
  }

  return merged
    .sort((a, b) => a.startIndex - b.startIndex)
    .map((item, idx) => ({
      ...item,
      id: `VT-${String(idx + 1).padStart(3, '0')}`,
    }));
}
