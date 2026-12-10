import { rankClarificationQuestions, type QuestionCandidate } from '@/lib/analysis/rankQuestions';
import {
  detectVagueTerms,
  mergeVerifiedVagueTerms,
} from '@/lib/analysis/vagueTerms';
import type { RawAiExtraction } from '@/lib/ai/schema';
import type {
  AnalysisMode,
  AuditItem,
  BriefEntry,
  DeliverableItem,
  DraftBrief,
  MissingInfoEntry,
  NormalizedAnalysisResult,
  OpenDecisionEntry,
  RequirementCategory,
  VerificationWarning,
} from '@/lib/types';
import {
  verifyAuditCandidates,
  type RawAuditCandidate,
} from '@/lib/verification/verifyEvidence';

export interface NormalizationOptions {
  mode: AnalysisMode;
  modelName: string | null;
  providerConfigured: boolean;
  notice?: string;
}

function getSourceOrigin(mode: AnalysisMode): AuditItem['sourceOrigin'] {
  if (mode === 'live_ai') {
    return 'ai_verified';
  }
  if (mode === 'demo_sample') {
    return 'demo_verified';
  }
  return 'rule_based_verified';
}

function getModeLabel(mode: AnalysisMode): string {
  switch (mode) {
    case 'live_ai':
      return 'Live AI Extraction + Deterministic Verification';
    case 'demo_sample':
      return 'Demo Mode (Illustrative Sample Analysis)';
    case 'rule_based_fallback':
      return 'Rule-Based Fallback (Live AI Not Configured)';
  }
}

function normalizeOverviewValue(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : 'To be confirmed';
}

export function normalizeAnalysisResult(
  sourceText: string,
  raw: RawAiExtraction,
  options: NormalizationOptions
): NormalizedAnalysisResult {
  const sourceOrigin = getSourceOrigin(options.mode);

  // Combine extracted items and missing_information into Stage-2 verification pipeline
  const candidates: RawAuditCandidate[] = [
    ...raw.items.map((item) => ({
      item_id: item.item_id,
      category: item.category,
      statement: item.statement,
      status: item.status,
      verbatim_quote: item.verbatim_quote,
      risk_note: item.risk_note,
      related_question: item.related_question,
    })),
    ...raw.missing_information.map((missing) => ({
      item_id: missing.item_id,
      category: missing.category,
      statement: missing.requirement,
      status: missing.status,
      verbatim_quote: missing.verbatim_quote,
      risk_note: missing.risk_note,
      related_question: missing.clarification_question,
    })),
  ];

  const { verifiedItems, warnings } = verifyAuditCandidates(
    sourceText,
    candidates,
    sourceOrigin
  );

  const verifiedById = new Map<string, AuditItem>();
  for (const item of verifiedItems) {
    verifiedById.set(item.itemId, item);
  }

  const allWarnings: VerificationWarning[] = [...warnings];

  // Build Draft Brief strictly from verified items
  const functionalities: BriefEntry[] = [];
  const designRequirements: BriefEntry[] = [];
  const technicalRequirements: BriefEntry[] = [];
  const briefDeliverables: BriefEntry[] = [];

  raw.draft_brief.confirmed_scope.forEach((entry, idx) => {
    const linked = verifiedById.get(entry.linked_item_id);
    if (!linked || linked.status !== 'confirmed' || !linked.evidence) {
      allWarnings.push({
        warningId: `W-BRIEF-${String(idx + 1).padStart(3, '0')}`,
        itemId: entry.linked_item_id,
        attemptedStatus: 'confirmed',
        statement: entry.statement,
        attemptedQuote: linked?.evidence?.quote ?? null,
        reason: 'UNVERIFIED_BRIEF_REFERENCE',
        explanation:
          'Draft brief item was withheld from Confirmed Scope because its linked requirement failed deterministic evidence verification or is not confirmed.',
      });
      return;
    }

    const briefItem: BriefEntry = {
      id: `CB-${String(idx + 1).padStart(3, '0')}`,
      text: entry.statement,
      status: 'confirmed',
      linkedItemId: linked.itemId,
      evidenceQuote: linked.evidence.quote,
      isUserEdited: false,
    };

    switch (entry.scope_bucket) {
      case 'functionalities':
        functionalities.push(briefItem);
        break;
      case 'design_requirements':
        designRequirements.push(briefItem);
        break;
      case 'technical_requirements':
        technicalRequirements.push(briefItem);
        break;
      case 'deliverables':
        briefDeliverables.push(briefItem);
        break;
    }
  });

  // Backfill any verified confirmed items not already represented in brief scope
  const coveredConfirmedIds = new Set(
    [
      ...functionalities,
      ...designRequirements,
      ...technicalRequirements,
      ...briefDeliverables,
    ]
      .map((entry) => entry.linkedItemId)
      .filter((id): id is string => Boolean(id))
  );

  verifiedItems
    .filter((item) => item.status === 'confirmed' && !coveredConfirmedIds.has(item.itemId))
    .forEach((item, idx) => {
      const entry: BriefEntry = {
        id: `CB-AUTO-${String(idx + 1).padStart(3, '0')}`,
        text: item.statement,
        status: 'confirmed',
        linkedItemId: item.itemId,
        evidenceQuote: item.evidence?.quote ?? null,
        isUserEdited: false,
      };
      if (item.category === 'design_requirements') {
        designRequirements.push(entry);
      } else if (
        item.category === 'technical_constraints' ||
        item.category === 'platforms_and_integrations'
      ) {
        technicalRequirements.push(entry);
      } else if (item.category === 'deliverables') {
        briefDeliverables.push(entry);
      } else {
        functionalities.push(entry);
      }
    });

  // Open decisions must reference verified unclear items
  const openDecisions: OpenDecisionEntry[] = [];
  const coveredUnclearIds = new Set<string>();

  raw.draft_brief.open_decisions.forEach((entry, idx) => {
    const linked = verifiedById.get(entry.linked_item_id);
    if (!linked || !linked.evidence || linked.status === 'missing') {
      allWarnings.push({
        warningId: `W-DEC-${String(idx + 1).padStart(3, '0')}`,
        itemId: entry.linked_item_id,
        attemptedStatus: 'unclear',
        statement: entry.statement,
        attemptedQuote: null,
        reason: 'UNVERIFIED_BRIEF_REFERENCE',
        explanation:
          'Open decision item was withheld because its linked source evidence could not be verified.',
      });
      return;
    }

    coveredUnclearIds.add(linked.itemId);
    openDecisions.push({
      id: `OD-${String(openDecisions.length + 1).padStart(3, '0')}`,
      statement: entry.statement,
      evidenceQuote: linked.evidence.quote,
      linkedItemId: linked.itemId,
      requiredDecision: entry.required_decision,
      isUserEdited: false,
    });
  });

  verifiedItems
    .filter((item) => item.status === 'unclear' && !coveredUnclearIds.has(item.itemId))
    .forEach((item) => {
      if (!item.evidence) {
        return;
      }
      openDecisions.push({
        id: `OD-${String(openDecisions.length + 1).padStart(3, '0')}`,
        statement: item.statement,
        evidenceQuote: item.evidence.quote,
        linkedItemId: item.itemId,
        requiredDecision:
          item.relatedQuestion ??
          (item.riskNote || 'Clarify exact client expectations.'),
        isUserEdited: false,
      });
    });

  // Missing information consolidated without inventing answers
  const missingInformation: MissingInfoEntry[] = [];
  const seenMissingLabels = new Set<string>();

  for (const tbc of raw.draft_brief.to_be_confirmed) {
    const norm = tbc.label.trim().toLowerCase();
    if (!norm || seenMissingLabels.has(norm)) {
      continue;
    }
    seenMissingLabels.add(norm);
    missingInformation.push({
      id: `MI-${String(missingInformation.length + 1).padStart(3, '0')}`,
      label: tbc.label.trim(),
      category: tbc.category,
      value: 'To be confirmed',
      riskNote: tbc.risk_note,
      isUserEdited: false,
    });
  }

  for (const item of verifiedItems) {
    if (item.status !== 'missing') {
      continue;
    }
    const norm = item.statement.trim().toLowerCase();
    if (!norm || seenMissingLabels.has(norm)) {
      continue;
    }
    seenMissingLabels.add(norm);
    missingInformation.push({
      id: `MI-${String(missingInformation.length + 1).padStart(3, '0')}`,
      label: item.statement.trim(),
      category: item.category,
      value: 'To be confirmed',
      riskNote: item.riskNote,
      isUserEdited: false,
    });
  }

  const draftBrief: DraftBrief = {
    projectOverview: {
      projectName: normalizeOverviewValue(raw.project_overview.project_name),
      projectObjective: normalizeOverviewValue(raw.project_overview.objective),
      projectSummary: normalizeOverviewValue(
        raw.project_overview.project_summary
      ),
      targetAudience: normalizeOverviewValue(
        raw.project_overview.target_audience
      ),
      platform: normalizeOverviewValue(raw.project_overview.platform),
      isUserEdited: {
        projectName: false,
        projectObjective: false,
        projectSummary: false,
        targetAudience: false,
        platform: false,
      },
    },
    confirmedScope: {
      functionalities,
      designRequirements,
      technicalRequirements,
      deliverables: briefDeliverables,
    },
    openDecisions,
    missingInformation,
    customNotes: '',
  };

  // Deliverables checklist — verified linkage required for confirmed/unclear scope
  const deliverables: DeliverableItem[] = [];
  raw.deliverables.forEach((deliv, idx) => {
    const linked = deliv.linked_item_id
      ? verifiedById.get(deliv.linked_item_id)
      : undefined;

    if (deliv.scope_group === 'confirmed') {
      if (!linked || linked.status !== 'confirmed' || !linked.evidence) {
        allWarnings.push({
          warningId: `W-DEL-${String(idx + 1).padStart(3, '0')}`,
          itemId: deliv.linked_item_id ?? 'UNLINKED',
          attemptedStatus: 'confirmed',
          statement: `${deliv.name}: ${deliv.description}`,
          attemptedQuote: null,
          reason: 'UNVERIFIED_BRIEF_REFERENCE',
          explanation:
            'Deliverable was withheld from Confirmed Deliverables because its linked requirement lacked verified source evidence.',
        });
        return;
      }

      deliverables.push({
        id: `DEL-${String(deliverables.length + 1).padStart(3, '0')}`,
        name: deliv.name,
        description: deliv.description,
        scopeGroup: 'confirmed',
        linkedItemId: linked.itemId,
        evidenceQuote: linked.evidence.quote,
        completed: false,
        userNotes: '',
        isUserEdited: false,
      });
      return;
    }

    if (deliv.scope_group === 'unclear') {
      if (!linked || !linked.evidence) {
        deliverables.push({
          id: `DEL-${String(deliverables.length + 1).padStart(3, '0')}`,
          name: deliv.name,
          description: deliv.description,
          scopeGroup: 'suggested_tbc',
          linkedItemId: null,
          evidenceQuote: null,
          completed: false,
          userNotes: '',
          isUserEdited: false,
        });
        return;
      }
      deliverables.push({
        id: `DEL-${String(deliverables.length + 1).padStart(3, '0')}`,
        name: deliv.name,
        description: deliv.description,
        scopeGroup: 'unclear',
        linkedItemId: linked.itemId,
        evidenceQuote: linked.evidence.quote,
        completed: false,
        userNotes: '',
        isUserEdited: false,
      });
      return;
    }

    deliverables.push({
      id: `DEL-${String(deliverables.length + 1).padStart(3, '0')}`,
      name: deliv.name,
      description: deliv.description,
      scopeGroup: 'suggested_tbc',
      linkedItemId: linked?.itemId ?? null,
      evidenceQuote: linked?.evidence?.quote ?? null,
      completed: false,
      userNotes: '',
      isUserEdited: false,
    });
  });

  // Vague terms: deterministic vocabulary + verified AI suggestions
  const deterministicVague = detectVagueTerms(sourceText);
  const vagueTerms = mergeVerifiedVagueTerms(
    sourceText,
    deterministicVague,
    raw.vague_terms
  );

  // Clarification questions: aggregate and deterministically rank/deduplicate
  const questionCandidates: QuestionCandidate[] = [
    ...raw.clarification_questions.map((q) => ({
      question: q.question,
      priority: q.priority,
      whyItMatters: q.why_it_matters,
      category: q.category,
      relatedItemId: q.related_item_id,
      relatedRequirement: q.related_requirement,
    })),
  ];

  for (const item of verifiedItems) {
    if (item.status !== 'confirmed' && item.relatedQuestion) {
      questionCandidates.push({
        question: item.relatedQuestion,
        priority:
          item.category === 'timeline' ||
          item.category === 'budget' ||
          item.category === 'platforms_and_integrations'
            ? 'high'
            : 'medium',
        whyItMatters:
          item.riskNote ||
          'Resolves an unclear or missing requirement before quoting.',
        category: item.category,
        relatedItemId: item.itemId,
        relatedRequirement: item.statement,
      });
    }
  }

  for (const vague of vagueTerms) {
    const categoryMap: Record<string, RequirementCategory> = {
      aesthetic: 'design_requirements',
      timeline: 'timeline',
      technical: 'technical_constraints',
      usability: 'design_requirements',
      scope: 'features_and_functionality',
      budget: 'budget',
    };
    questionCandidates.push({
      question: vague.suggestedQuestion,
      priority: vague.category === 'timeline' || vague.category === 'budget' ? 'high' : 'medium',
      whyItMatters: vague.riskNote,
      category: categoryMap[vague.category] ?? 'features_and_functionality',
      relatedItemId: null,
      relatedRequirement: `Ambiguous phrase: "${vague.term}"`,
    });
  }

  const clarificationQuestions = rankClarificationQuestions(questionCandidates);

  const confirmedCount = verifiedItems.filter(
    (item) => item.status === 'confirmed'
  ).length;
  const unclearCount = verifiedItems.filter(
    (item) => item.status === 'unclear'
  ).length;
  const missingCount = verifiedItems.filter(
    (item) => item.status === 'missing'
  ).length;

  return {
    sourceText,
    analysisSummary: raw.analysis_summary,
    items: verifiedItems,
    verificationWarnings: allWarnings,
    vagueTerms,
    draftBrief,
    deliverables,
    clarificationQuestions,
    metadata: {
      mode: options.mode,
      modeLabel: getModeLabel(options.mode),
      providerConfigured: options.providerConfigured,
      modelName: options.modelName,
      analyzedAt: new Date().toISOString(),
      sourceLength: sourceText.length,
      counts: {
        confirmed: confirmedCount,
        unclear: unclearCount,
        missing: missingCount,
        vagueTerms: vagueTerms.length,
        rejectedClaims: allWarnings.length,
        questions: clarificationQuestions.length,
      },
      notice: options.notice,
    },
  };
}
