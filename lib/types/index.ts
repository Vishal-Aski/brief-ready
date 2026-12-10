export type RequirementStatus = 'confirmed' | 'unclear' | 'missing';

export type RequirementCategory =
  | 'project_objective'
  | 'features_and_functionality'
  | 'design_requirements'
  | 'technical_constraints'
  | 'deliverables'
  | 'timeline'
  | 'budget'
  | 'content_and_assets'
  | 'responsibilities'
  | 'platforms_and_integrations'
  | 'acceptance_criteria';

export const CATEGORY_LABELS: Record<RequirementCategory, string> = {
  project_objective: 'Project Objective',
  features_and_functionality: 'Features & Functionality',
  design_requirements: 'Design Requirements',
  technical_constraints: 'Technical Constraints',
  deliverables: 'Deliverables',
  timeline: 'Timeline',
  budget: 'Budget',
  content_and_assets: 'Content & Assets',
  responsibilities: 'Responsibilities',
  platforms_and_integrations: 'Platforms & Integrations',
  acceptance_criteria: 'Acceptance Criteria',
};

export type QuestionPriority = 'high' | 'medium' | 'low';

export type AnalysisMode = 'live_ai' | 'demo_sample' | 'rule_based_fallback';

export interface EvidenceSpan {
  startIndex: number;
  endIndex: number;
}

export interface VerifiedEvidence {
  quote: string;
  startIndex: number;
  endIndex: number;
  occurrences: EvidenceSpan[];
  verified: true;
}

export interface AuditItem {
  itemId: string;
  category: RequirementCategory;
  statement: string;
  status: RequirementStatus;
  evidence: VerifiedEvidence | null;
  riskNote: string;
  relatedQuestion: string | null;
  sourceOrigin: 'ai_verified' | 'demo_verified' | 'rule_based_verified';
}

export type RejectionReason =
  | 'EXACT_SUBSTRING_NOT_FOUND'
  | 'EMPTY_OR_MISSING_QUOTE'
  | 'MISSING_ITEM_MUST_NOT_HAVE_QUOTE'
  | 'UNVERIFIED_BRIEF_REFERENCE';

export interface VerificationWarning {
  warningId: string;
  itemId: string;
  attemptedStatus: RequirementStatus;
  statement: string;
  attemptedQuote: string | null;
  reason: RejectionReason;
  explanation: string;
}

export type VagueTermCategory =
  | 'aesthetic'
  | 'timeline'
  | 'technical'
  | 'usability'
  | 'scope'
  | 'budget';

export interface VagueTermFinding {
  id: string;
  term: string;
  canonicalTerm: string;
  category: VagueTermCategory;
  explanation: string;
  riskNote: string;
  suggestedQuestion: string;
  startIndex: number;
  endIndex: number;
  occurrences: EvidenceSpan[];
  detectionSource: 'deterministic_vocabulary' | 'ai_verified';
}

export interface BriefEntry {
  id: string;
  text: string;
  status: RequirementStatus | 'user_custom';
  linkedItemId: string | null;
  evidenceQuote: string | null;
  isUserEdited: boolean;
  note?: string;
}

export interface OpenDecisionEntry {
  id: string;
  statement: string;
  evidenceQuote: string;
  linkedItemId: string;
  requiredDecision: string;
  isUserEdited: boolean;
}

export interface MissingInfoEntry {
  id: string;
  label: string;
  category: RequirementCategory;
  value: string;
  riskNote: string;
  isUserEdited: boolean;
}

export interface DraftBrief {
  projectOverview: {
    projectName: string;
    projectObjective: string;
    projectSummary: string;
    targetAudience: string;
    platform: string;
    isUserEdited: {
      projectName: boolean;
      projectObjective: boolean;
      projectSummary: boolean;
      targetAudience: boolean;
      platform: boolean;
    };
  };
  confirmedScope: {
    functionalities: BriefEntry[];
    designRequirements: BriefEntry[];
    technicalRequirements: BriefEntry[];
    deliverables: BriefEntry[];
  };
  openDecisions: OpenDecisionEntry[];
  missingInformation: MissingInfoEntry[];
  customNotes: string;
}

export type DeliverableScopeGroup =
  | 'confirmed'
  | 'unclear'
  | 'suggested_tbc'
  | 'user_added';

export interface DeliverableItem {
  id: string;
  name: string;
  description: string;
  scopeGroup: DeliverableScopeGroup;
  linkedItemId: string | null;
  evidenceQuote: string | null;
  completed: boolean;
  userNotes: string;
  isUserEdited: boolean;
}

export interface ClarificationQuestion {
  questionId: string;
  question: string;
  priority: QuestionPriority;
  whyItMatters: string;
  category: RequirementCategory;
  relatedItemId: string | null;
  relatedRequirement: string | null;
  rankScore: number;
  isUserEdited: boolean;
}

export interface AnalysisMetadata {
  mode: AnalysisMode;
  modeLabel: string;
  providerConfigured: boolean;
  modelName: string | null;
  analyzedAt: string;
  sourceLength: number;
  counts: {
    confirmed: number;
    unclear: number;
    missing: number;
    vagueTerms: number;
    rejectedClaims: number;
    questions: number;
  };
  notice?: string;
}

export interface NormalizedAnalysisResult {
  sourceText: string;
  analysisSummary: string;
  items: AuditItem[];
  verificationWarnings: VerificationWarning[];
  vagueTerms: VagueTermFinding[];
  draftBrief: DraftBrief;
  deliverables: DeliverableItem[];
  clarificationQuestions: ClarificationQuestion[];
  metadata: AnalysisMetadata;
}

export interface ActiveHighlight {
  id: string;
  label: string;
  quote: string;
  status: RequirementStatus | 'vague';
  occurrences: EvidenceSpan[];
  activeOccurrenceIndex: number;
}
