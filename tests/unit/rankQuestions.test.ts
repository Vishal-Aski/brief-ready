import { describe, expect, it } from 'vitest';
import {
  rankClarificationQuestions,
  type QuestionCandidate,
} from '@/lib/analysis/rankQuestions';

describe('rankClarificationQuestions — Deterministic Question Prioritizer', () => {
  it('1. ranks high-impact scope, integration, timeline, and budget questions before low-priority design preferences', () => {
    const candidates: QuestionCandidate[] = [
      {
        question: 'Do you have any preferred design references or colors?',
        priority: 'low',
        whyItMatters: 'Clarifies visual preferences.',
        category: 'design_requirements',
        relatedItemId: 'R005',
        relatedRequirement: 'Modern design',
      },
      {
        question: 'What is the expected project delivery date?',
        priority: 'high',
        whyItMatters: 'Sets schedule commitment.',
        category: 'timeline',
        relatedItemId: 'M001',
        relatedRequirement: 'Delivery deadline',
      },
      {
        question: 'Which specific payment gateways must be supported?',
        priority: 'high',
        whyItMatters: 'Defines API integration scope.',
        category: 'platforms_and_integrations',
        relatedItemId: 'R002',
        relatedRequirement: 'Online payments',
      },
      {
        question: 'Will you provide website copy and product images?',
        priority: 'medium',
        whyItMatters: 'Avoids content launch delays.',
        category: 'content_and_assets',
        relatedItemId: 'M003',
        relatedRequirement: 'Content ownership',
      },
    ];

    const ranked = rankClarificationQuestions(candidates);
    expect(ranked[0]?.priority).toBe('high');
    expect(ranked[1]?.priority).toBe('high');
    expect(ranked[ranked.length - 1]?.priority).toBe('low');
    expect(ranked[ranked.length - 1]?.question).toContain('design references');
  });

  it('2. removes exact and near-duplicate questions cleanly', () => {
    const candidates: QuestionCandidate[] = [
      {
        question: 'What is the expected project delivery date?',
        priority: 'high',
        whyItMatters: 'Schedule planning.',
        category: 'timeline',
        relatedItemId: 'M001',
        relatedRequirement: 'Deadline',
      },
      {
        question: 'What is the expected project delivery date',
        priority: 'medium',
        whyItMatters: 'Duplicate phrasing.',
        category: 'timeline',
        relatedItemId: null,
        relatedRequirement: null,
      },
      {
        question: 'What is the expected delivery date for this project?',
        priority: 'high',
        whyItMatters: 'Near duplicate.',
        category: 'timeline',
        relatedItemId: null,
        relatedRequirement: null,
      },
      {
        question: 'Which payment gateways are required?',
        priority: 'high',
        whyItMatters: 'Gateway integration.',
        category: 'platforms_and_integrations',
        relatedItemId: 'R002',
        relatedRequirement: 'Payments',
      },
    ];

    const ranked = rankClarificationQuestions(candidates);
    expect(ranked).toHaveLength(2);
    expect(ranked.map((q) => q.questionId)).toEqual(['Q001', 'Q002']);
  });

  it('3. produces identical deterministic ordering regardless of input order', () => {
    const setA: QuestionCandidate[] = [
      {
        question: 'How many pages are expected?',
        priority: 'medium',
        whyItMatters: 'UI scope.',
        category: 'deliverables',
        relatedItemId: 'M004',
        relatedRequirement: 'Pages',
      },
      {
        question: 'What budget range is allocated?',
        priority: 'high',
        whyItMatters: 'Architecture constraints.',
        category: 'budget',
        relatedItemId: 'M002',
        relatedRequirement: 'Budget',
      },
      {
        question: 'Do you have preferred design references?',
        priority: 'low',
        whyItMatters: 'Visual direction.',
        category: 'design_requirements',
        relatedItemId: 'R005',
        relatedRequirement: 'Design',
      },
    ];

    const setB = [...setA].reverse();

    const rankedA = rankClarificationQuestions(setA);
    const rankedB = rankClarificationQuestions(setB);

    expect(rankedA.map((q) => q.question)).toEqual(
      rankedB.map((q) => q.question)
    );
    expect(rankedA.map((q) => q.rankScore)).toEqual(
      rankedB.map((q) => q.rankScore)
    );
  });
});
