import { describe, expect, it } from 'vitest';
import {
  detectVagueTerms,
  mergeVerifiedVagueTerms,
} from '@/lib/analysis/vagueTerms';

describe('detectVagueTerms — Deterministic Subjective & Ambiguous Term Detector', () => {
  it('1. detects known vague expressions with exact source substrings', () => {
    const source =
      'Build a modern website quickly. It must be user-friendly, responsive, and scalable ASAP.';
    const findings = detectVagueTerms(source);
    const terms = findings.map((f) => f.canonicalTerm);

    expect(terms).toContain('modern');
    expect(terms).toContain('quickly');
    expect(terms).toContain('user-friendly');
    expect(terms).toContain('responsive');
    expect(terms).toContain('scalable');
    expect(terms).toContain('asap');

    for (const finding of findings) {
      expect(source.slice(finding.startIndex, finding.endIndex)).toBe(
        finding.term
      );
      expect(finding.explanation.length).toBeGreaterThan(10);
      expect(finding.riskNote.length).toBeGreaterThan(10);
      expect(finding.suggestedQuestion.length).toBeGreaterThan(10);
    }
  });

  it('2. detects capitalization variations while preserving exact casing in term', () => {
    const source = 'We need a MODERN site DELIVERED Quickly and ASAP!';
    const findings = detectVagueTerms(source);

    const modern = findings.find((f) => f.canonicalTerm === 'modern');
    const quickly = findings.find((f) => f.canonicalTerm === 'quickly');
    const asap = findings.find((f) => f.canonicalTerm === 'asap');

    expect(modern?.term).toBe('MODERN');
    expect(quickly?.term).toBe('Quickly');
    expect(asap?.term).toBe('ASAP');
  });

  it('3. enforces word-boundary matching so substrings inside unrelated words do not match', () => {
    const source =
      'Our breakfast cafe serves cleaners and postmodernism art with quickstep music.';
    const findings = detectVagueTerms(source);
    expect(findings).toHaveLength(0);
  });

  it('4. does not report words absent from the message', () => {
    const source =
      'Develop a 5-page Next.js site using Stripe Checkout launching on 15 January 2027.';
    const findings = detectVagueTerms(source);
    expect(findings).toHaveLength(0);
  });

  it('5. merges AI-suggested vague terms only when exact substring verification passes', () => {
    const source = 'Make the onboarding flow frictionless and modern.';
    const deterministic = detectVagueTerms(source);
    const merged = mergeVerifiedVagueTerms(source, deterministic, [
      {
        term: 'frictionless',
        risk_note: 'Step count and validation rules are unspecified.',
        client_question: 'Which signup fields should be skipped or required?',
      },
      {
        term: 'ultra-minimalist',
        risk_note: 'Hallucinated phrase not in source',
        client_question: 'Do you want ultra-minimalist UI?',
      },
    ]);

    expect(merged.map((m) => m.term)).toEqual(['frictionless', 'modern']);
  });
});
