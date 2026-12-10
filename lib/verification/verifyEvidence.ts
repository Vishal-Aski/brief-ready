import type {
  AuditItem,
  EvidenceSpan,
  RejectionReason,
  RequirementCategory,
  RequirementStatus,
  VerificationWarning,
  VerifiedEvidence,
} from '@/lib/types';

export interface RawAuditCandidate {
  item_id: string;
  category: RequirementCategory;
  statement: string;
  status: RequirementStatus;
  verbatim_quote: string | null;
  risk_note: string;
  related_question?: string | null;
}

export interface QuoteVerificationValid {
  valid: true;
  evidence: VerifiedEvidence | null;
}

export interface QuoteVerificationInvalid {
  valid: false;
  reason: RejectionReason;
  explanation: string;
}

export type QuoteVerificationResult =
  | QuoteVerificationValid
  | QuoteVerificationInvalid;

export interface AuditVerificationResult {
  verifiedItems: AuditItem[];
  rejectedItems: RawAuditCandidate[];
  warnings: VerificationWarning[];
}

/**
 * Finds all exact, non-overlapping UTF-16 code unit spans of `quote` in `sourceText`.
 * Never normalizes whitespace, casing, or punctuation.
 */
export function findExactOccurrences(
  sourceText: string,
  quote: string
): EvidenceSpan[] {
  if (quote.length === 0) {
    return [];
  }

  const occurrences: EvidenceSpan[] = [];
  let searchFrom = 0;

  while (searchFrom <= sourceText.length - quote.length) {
    const foundIndex = sourceText.indexOf(quote, searchFrom);
    if (foundIndex === -1) {
      break;
    }
    const endIndex = foundIndex + quote.length;
    occurrences.push({ startIndex: foundIndex, endIndex });
    searchFrom = endIndex;
  }

  return occurrences;
}

/**
 * Verifies a single requirement quotation deterministically against the exact original source text.
 * - Confirmed and Unclear items MUST contain a non-empty verbatim substring that matches byte-for-byte.
 * - Missing items MUST have a null quotation so missing information never pretends to have source evidence.
 */
export function verifyEvidenceQuote(
  sourceText: string,
  verbatimQuote: string | null | undefined,
  status: RequirementStatus
): QuoteVerificationResult {
  if (status === 'missing') {
    if (verbatimQuote !== null && verbatimQuote !== undefined) {
      return {
        valid: false,
        reason: 'MISSING_ITEM_MUST_NOT_HAVE_QUOTE',
        explanation:
          'Missing requirements must not carry source quotations. Claim was withheld to prevent fabricated evidence.',
      };
    }
    return {
      valid: true,
      evidence: null,
    };
  }

  if (typeof verbatimQuote !== 'string' || verbatimQuote.trim().length === 0) {
    return {
      valid: false,
      reason: 'EMPTY_OR_MISSING_QUOTE',
      explanation: `A ${status} requirement requires an exact non-empty quotation from the client message, but none was provided.`,
    };
  }

  // Exact substring verification without any whitespace, case, or punctuation normalization
  const occurrences = findExactOccurrences(sourceText, verbatimQuote);
  const firstMatch = occurrences[0];

  if (!firstMatch) {
    return {
      valid: false,
      reason: 'EXACT_SUBSTRING_NOT_FOUND',
      explanation:
        'Claim withheld because the provided quotation is not an exact substring of the original client message (possible paraphrase, casing, whitespace, or punctuation mismatch).',
    };
  }

  return {
    valid: true,
    evidence: {
      quote: verbatimQuote,
      startIndex: firstMatch.startIndex,
      endIndex: firstMatch.endIndex,
      occurrences,
      verified: true,
    },
  };
}

/**
 * Runs deterministic stage-2 verification over all extracted requirements.
 * Unverified Confirmed/Unclear items are excluded from the verified audit and emitted as warnings.
 */
export function verifyAuditCandidates(
  sourceText: string,
  candidates: RawAuditCandidate[],
  sourceOrigin: AuditItem['sourceOrigin']
): AuditVerificationResult {
  const verifiedItems: AuditItem[] = [];
  const rejectedItems: RawAuditCandidate[] = [];
  const warnings: VerificationWarning[] = [];

  candidates.forEach((candidate, index) => {
    const check = verifyEvidenceQuote(
      sourceText,
      candidate.verbatim_quote,
      candidate.status
    );

    if (!check.valid) {
      rejectedItems.push(candidate);
      warnings.push({
        warningId: `W-${String(index + 1).padStart(3, '0')}`,
        itemId: candidate.item_id,
        attemptedStatus: candidate.status,
        statement: candidate.statement,
        attemptedQuote: candidate.verbatim_quote,
        reason: check.reason,
        explanation: check.explanation,
      });
      return;
    }

    verifiedItems.push({
      itemId: candidate.item_id,
      category: candidate.category,
      statement: candidate.statement,
      status: candidate.status,
      evidence: check.evidence,
      riskNote: candidate.risk_note,
      relatedQuestion: candidate.related_question ?? null,
      sourceOrigin,
    });
  });

  return {
    verifiedItems,
    rejectedItems,
    warnings,
  };
}

/**
 * Verifies an AI-suggested vague term phrase against the exact original source text.
 */
export function verifyExactPhrasePresence(
  sourceText: string,
  phrase: string
): EvidenceSpan[] {
  if (typeof phrase !== 'string' || phrase.trim().length === 0) {
    return [];
  }
  return findExactOccurrences(sourceText, phrase);
}
