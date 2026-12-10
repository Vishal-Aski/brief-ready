import { describe, expect, it } from 'vitest';
import {
  findExactOccurrences,
  verifyAuditCandidates,
  verifyEvidenceQuote,
  verifyExactPhrasePresence,
  type RawAuditCandidate,
} from '@/lib/verification/verifyEvidence';

describe('verifyEvidenceQuote — Anti-Hallucination Substring Verification Engine', () => {
  const sampleSource =
    'Build a modern e-commerce website quickly. It should have online payment options, and an admin dashboard!';

  it('1. accepts an exact verbatim quotation for confirmed status', () => {
    const result = verifyEvidenceQuote(
      sampleSource,
      'online payment options',
      'confirmed'
    );
    expect(result.valid).toBe(true);
    if (result.valid && result.evidence) {
      expect(result.evidence.quote).toBe('online payment options');
      expect(result.evidence.verified).toBe(true);
      expect(
        sampleSource.slice(
          result.evidence.startIndex,
          result.evidence.endIndex
        )
      ).toBe('online payment options');
    }
  });

  it('2. rejects a fabricated quotation not present in sourceText', () => {
    const result = verifyEvidenceQuote(
      sampleSource,
      'must support Stripe and PayPal webhooks',
      'confirmed'
    );
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toBe('EXACT_SUBSTRING_NOT_FOUND');
    }
  });

  it('3. rejects a paraphrased quotation ("Create a beautiful modern website")', () => {
    const result = verifyEvidenceQuote(
      sampleSource,
      'Create a beautiful modern website',
      'unclear'
    );
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toBe('EXACT_SUBSTRING_NOT_FOUND');
    }
  });

  it('4. rejects missing/empty/null quotation for confirmed items', () => {
    expect(verifyEvidenceQuote(sampleSource, null, 'confirmed').valid).toBe(
      false
    );
    expect(verifyEvidenceQuote(sampleSource, '', 'confirmed').valid).toBe(
      false
    );
    expect(verifyEvidenceQuote(sampleSource, '   ', 'confirmed').valid).toBe(
      false
    );
  });

  it('5. rejects missing/empty/null quotation for unclear items', () => {
    const nullResult = verifyEvidenceQuote(sampleSource, null, 'unclear');
    const emptyResult = verifyEvidenceQuote(sampleSource, '', 'unclear');
    expect(nullResult.valid).toBe(false);
    expect(emptyResult.valid).toBe(false);
    if (!nullResult.valid) {
      expect(nullResult.reason).toBe('EMPTY_OR_MISSING_QUOTE');
    }
  });

  it('6. accepts missing status with null quotation and rejects missing status with fabricated quote', () => {
    const validMissing = verifyEvidenceQuote(sampleSource, null, 'missing');
    expect(validMissing.valid).toBe(true);
    if (validMissing.valid) {
      expect(validMissing.evidence).toBeNull();
    }

    const invalidMissing = verifyEvidenceQuote(
      sampleSource,
      'quickly',
      'missing'
    );
    expect(invalidMissing.valid).toBe(false);
    if (!invalidMissing.valid) {
      expect(invalidMissing.reason).toBe('MISSING_ITEM_MUST_NOT_HAVE_QUOTE');
    }
  });

  it('7. rejects case mismatch without normalizing case', () => {
    const result = verifyEvidenceQuote(
      sampleSource,
      'build a modern e-commerce website',
      'confirmed'
    );
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toBe('EXACT_SUBSTRING_NOT_FOUND');
    }
  });

  it('8. rejects punctuation mismatch without stripping punctuation', () => {
    const result = verifyEvidenceQuote(
      sampleSource,
      'an admin dashboard.',
      'confirmed'
    );
    expect(result.valid).toBe(false);
  });

  it('9. rejects whitespace mismatch without normalizing spaces', () => {
    const result = verifyEvidenceQuote(
      sampleSource,
      'Build  a modern e-commerce website',
      'confirmed'
    );
    expect(result.valid).toBe(false);
  });

  it('10. handles repeated quotations predictably with all occurrences sorted in order', () => {
    const repeatedSource =
      'Need a website now. The website must load fast and that website needs login.';
    const occurrences = findExactOccurrences(repeatedSource, 'website');
    expect(occurrences).toHaveLength(3);
    expect(occurrences[0]).toEqual({ startIndex: 7, endIndex: 14 });
    expect(occurrences[1]).toEqual({ startIndex: 24, endIndex: 31 });
    expect(occurrences[2]).toEqual({ startIndex: 56, endIndex: 63 });

    for (const span of occurrences) {
      expect(repeatedSource.slice(span.startIndex, span.endIndex)).toBe(
        'website'
      );
    }
  });

  it('11. calculates exact startIndex and endIndex offsets on backend', () => {
    const text = 'Hello client! Build a modern website quickly.';
    const quote = 'Build a modern website';
    const result = verifyEvidenceQuote(text, quote, 'confirmed');
    expect(result.valid).toBe(true);
    if (result.valid && result.evidence) {
      expect(result.evidence.startIndex).toBe(14);
      expect(result.evidence.endIndex).toBe(36);
      expect(
        text.slice(result.evidence.startIndex, result.evidence.endIndex)
      ).toBe(quote);
    }
  });

  it('12. handles Unicode source content (emojis, smart quotes, accented characters, Devanagari) accurately', () => {
    const unicodeSource =
      '🚀 Launch “Café Store” — हमें ऑनलाइन पेमेंट (UPI) चाहिए quickly.';
    const quote = '“Café Store” — हमें ऑनलाइन पेमेंट (UPI)';
    const result = verifyEvidenceQuote(unicodeSource, quote, 'confirmed');
    expect(result.valid).toBe(true);
    if (result.valid && result.evidence) {
      expect(
        unicodeSource.slice(
          result.evidence.startIndex,
          result.evidence.endIndex
        )
      ).toBe(quote);
    }
  });
});

describe('verifyAuditCandidates & verifyExactPhrasePresence', () => {
  it('withholds invalid items and emits structured VerificationWarnings', () => {
    const source = 'Build an admin dashboard quickly.';
    const candidates: RawAuditCandidate[] = [
      {
        item_id: 'R001',
        category: 'features_and_functionality',
        statement: 'Admin dashboard is requested.',
        status: 'confirmed',
        verbatim_quote: 'an admin dashboard',
        risk_note: '',
      },
      {
        item_id: 'R002',
        category: 'budget',
        statement: 'Client approved a $5,000 budget.',
        status: 'confirmed',
        verbatim_quote: 'budget is $5,000',
        risk_note: '',
      },
      {
        item_id: 'M001',
        category: 'timeline',
        statement: 'Exact launch date',
        status: 'missing',
        verbatim_quote: null,
        risk_note: 'Required for planning.',
      },
    ];

    const summary = verifyAuditCandidates(source, candidates, 'ai_verified');
    expect(summary.verifiedItems).toHaveLength(2);
    expect(summary.verifiedItems.map((i) => i.itemId)).toEqual([
      'R001',
      'M001',
    ]);
    expect(summary.rejectedItems).toHaveLength(1);
    expect(summary.warnings).toHaveLength(1);
    expect(summary.warnings[0]?.itemId).toBe('R002');
    expect(summary.warnings[0]?.reason).toBe('EXACT_SUBSTRING_NOT_FOUND');
  });

  it('verifies exact phrase presence for AI-suggested vague terms', () => {
    const source = 'Make it super slick and fast.';
    expect(verifyExactPhrasePresence(source, 'super slick')).toEqual([
      { startIndex: 8, endIndex: 19 },
    ]);
    expect(verifyExactPhrasePresence(source, 'Super Slick')).toEqual([]);
  });
});
