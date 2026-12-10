import type {
  ClarificationQuestion,
  QuestionPriority,
  RequirementCategory,
} from '@/lib/types';

export interface QuestionCandidate {
  question: string;
  priority: QuestionPriority;
  whyItMatters: string;
  category: RequirementCategory;
  relatedItemId: string | null;
  relatedRequirement: string | null;
}

const PRIORITY_BASE_SCORE: Record<QuestionPriority, number> = {
  high: 300,
  medium: 200,
  low: 100,
};

/**
 * Deterministic ordering of categories from highest scope/delivery impact to lowest:
 * 1. Scope-defining decisions
 * 2. Critical integrations & technical constraints
 * 3. Budget and timeline
 * 4. Dependencies and ownership
 * 5. Acceptance criteria
 * 6. Design & other preferences
 */
const CATEGORY_WEIGHT: Record<RequirementCategory, number> = {
  features_and_functionality: 65,
  project_objective: 60,
  deliverables: 55,
  platforms_and_integrations: 50,
  technical_constraints: 45,
  timeline: 42,
  budget: 40,
  responsibilities: 32,
  content_and_assets: 30,
  acceptance_criteria: 25,
  design_requirements: 15,
};

const HIGH_IMPACT_PATTERNS = [
  /\b(deadline|delivery date|launch date|timeline|milestone|asap|quickly)\b/i,
  /\b(budget|cost|pricing|price|payment gateway|stripe|razorpay|paypal)\b/i,
  /\b(scope|admin dashboard|authentication|roles|integrations?|api)\b/i,
];

function normalizeForDedupe(question: string): string {
  return question
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): Set<string> {
  const stopWords = new Set([
    'what',
    'which',
    'will',
    'who',
    'how',
    'are',
    'is',
    'the',
    'a',
    'an',
    'to',
    'for',
    'of',
    'and',
    'or',
    'be',
    'do',
    'you',
    'your',
    'there',
    'any',
    'need',
    'needed',
    'should',
    'must',
    'expected',
    'required',
    'specific',
    'project',
    'website',
  ]);
  const tokens = normalizeForDedupe(text)
    .split(' ')
    .filter((token) => token.length > 2 && !stopWords.has(token));
  return new Set(tokens);
}

function areQuestionsNearDuplicate(a: string, b: string): boolean {
  const normA = normalizeForDedupe(a);
  const normB = normalizeForDedupe(b);
  if (normA === normB) {
    return true;
  }

  const tokensA = tokenize(a);
  const tokensB = tokenize(b);
  if (tokensA.size === 0 || tokensB.size === 0) {
    return false;
  }

  let intersectionCount = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) {
      intersectionCount += 1;
    }
  }

  const minSize = Math.min(tokensA.size, tokensB.size);
  // Treat as duplicate only when the core subject tokens substantially overlap
  return minSize >= 2 && intersectionCount / minSize >= 0.8;
}

function computeEffectivePriority(
  candidate: QuestionCandidate
): QuestionPriority {
  if (candidate.priority === 'high') {
    return 'high';
  }
  if (
    candidate.category === 'timeline' ||
    candidate.category === 'budget' ||
    candidate.category === 'platforms_and_integrations'
  ) {
    return 'high';
  }
  return candidate.priority;
}

function computeRankScore(
  candidate: QuestionCandidate,
  effectivePriority: QuestionPriority
): number {
  const base = PRIORITY_BASE_SCORE[effectivePriority];
  const categoryWeight = CATEGORY_WEIGHT[candidate.category] ?? 10;
  const keywordBoost = HIGH_IMPACT_PATTERNS.some((pattern) =>
    pattern.test(candidate.question)
  )
    ? 12
    : 0;
  const linkedBoost = candidate.relatedItemId ? 5 : 0;
  return base + categoryWeight + keywordBoost + linkedBoost;
}

/**
 * Deterministically ranks and deduplicates client clarification questions.
 * Higher-priority and higher-impact questions always appear first.
 */
export function rankClarificationQuestions(
  candidates: QuestionCandidate[]
): ClarificationQuestion[] {
  const scored = candidates
    .filter((item) => item.question.trim().length > 0)
    .map((candidate) => {
      const effectivePriority = computeEffectivePriority(candidate);
      const rankScore = computeRankScore(candidate, effectivePriority);
      return {
        candidate,
        effectivePriority,
        rankScore,
      };
    });

  // Sort deterministically by score desc, then category weight desc, then alphabetical question
  scored.sort((a, b) => {
    if (b.rankScore !== a.rankScore) {
      return b.rankScore - a.rankScore;
    }
    const catDiff =
      CATEGORY_WEIGHT[b.candidate.category] -
      CATEGORY_WEIGHT[a.candidate.category];
    if (catDiff !== 0) {
      return catDiff;
    }
    return a.candidate.question.localeCompare(b.candidate.question);
  });

  const deduplicated: ClarificationQuestion[] = [];

  for (const entry of scored) {
    const cleanQuestion = entry.candidate.question.trim();
    const isDuplicate = deduplicated.some((existing) =>
      areQuestionsNearDuplicate(existing.question, cleanQuestion)
    );
    if (isDuplicate) {
      continue;
    }

    deduplicated.push({
      questionId: `Q${String(deduplicated.length + 1).padStart(3, '0')}`,
      question: cleanQuestion,
      priority: entry.effectivePriority,
      whyItMatters: entry.candidate.whyItMatters.trim(),
      category: entry.candidate.category,
      relatedItemId: entry.candidate.relatedItemId,
      relatedRequirement: entry.candidate.relatedRequirement,
      rankScore: entry.rankScore,
      isUserEdited: false,
    });
  }

  return deduplicated;
}
