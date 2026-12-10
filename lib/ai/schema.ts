import { z } from 'zod';

export const RequirementCategorySchema = z.enum([
  'project_objective',
  'features_and_functionality',
  'design_requirements',
  'technical_constraints',
  'deliverables',
  'timeline',
  'budget',
  'content_and_assets',
  'responsibilities',
  'platforms_and_integrations',
  'acceptance_criteria',
]);

export const RequirementStatusSchema = z.enum([
  'confirmed',
  'unclear',
  'missing',
]);

export const AuditItemExtractionSchema = z.object({
  item_id: z
    .string()
    .describe('Unique identifier such as R001, R002, etc.'),
  category: RequirementCategorySchema,
  statement: z
    .string()
    .describe(
      'Factual requirement statement describing only what the client asked or left ambiguous.'
    ),
  status: RequirementStatusSchema,
  verbatim_quote: z
    .string()
    .nullable()
    .describe(
      'EXACT character-for-character substring from the client request for confirmed or unclear items. MUST be null for missing items.'
    ),
  risk_note: z
    .string()
    .describe(
      'Brief note explaining ambiguity or delivery risk, or empty string if clear.'
    ),
  related_question: z
    .string()
    .nullable()
    .describe(
      'Targeted client question if unclear or missing; null if fully clear.'
    ),
});

export const MissingItemExtractionSchema = z.object({
  item_id: z.string().describe('Unique identifier such as M001, M002, etc.'),
  category: RequirementCategorySchema,
  requirement: z
    .string()
    .describe('Important missing project detail such as Delivery deadline.'),
  status: z.enum(['missing']),
  verbatim_quote: z
    .string()
    .nullable()
    .describe('Always null for missing items. Never fabricate a quote.'),
  risk_note: z
    .string()
    .describe('Why this missing parameter affects quoting or delivery.'),
  clarification_question: z
    .string()
    .describe('Specific question to ask the client to resolve this gap.'),
});

export const VagueTermExtractionSchema = z.object({
  term: z
    .string()
    .describe(
      'Exact subjective or ambiguous phrase copied character-for-character from the client message.'
    ),
  risk_note: z.string().describe('Why this phrase introduces scope risk.'),
  client_question: z
    .string()
    .describe('Concrete question clarifying this phrase.'),
});

export const BriefConfirmedItemSchema = z.object({
  statement: z.string(),
  linked_item_id: z
    .string()
    .describe('Must reference a confirmed item_id from items.'),
  scope_bucket: z.enum([
    'functionalities',
    'design_requirements',
    'technical_requirements',
    'deliverables',
  ]),
});

export const BriefOpenDecisionSchema = z.object({
  statement: z.string(),
  linked_item_id: z
    .string()
    .describe('Must reference an unclear item_id from items.'),
  required_decision: z.string(),
});

export const BriefTbcItemSchema = z.object({
  label: z.string(),
  category: RequirementCategorySchema,
  linked_item_id: z.string().nullable(),
  risk_note: z.string(),
});

export const DeliverableExtractionSchema = z.object({
  name: z.string(),
  description: z.string(),
  scope_group: z.enum(['confirmed', 'unclear', 'suggested_tbc']),
  linked_item_id: z.string().nullable(),
});

export const ClarificationQuestionExtractionSchema = z.object({
  question_id: z.string().describe('Unique ID such as Q001, Q002.'),
  question: z.string(),
  priority: z.enum(['high', 'medium', 'low']),
  why_it_matters: z.string(),
  category: RequirementCategorySchema,
  related_item_id: z.string().nullable(),
  related_requirement: z.string().nullable(),
});

/**
 * Strict extraction schema compatible with OpenAI Structured Outputs.
 * All fields are explicitly defined and non-optional (nullable where absent).
 */
export const AiExtractionResponseSchema = z.object({
  analysis_summary: z
    .string()
    .describe(
      'Concise 1-2 sentence factual summary strictly grounded in the original client text.'
    ),
  project_overview: z.object({
    project_name: z
      .string()
      .describe('Explicitly stated project name, or "To be confirmed".'),
    objective: z
      .string()
      .describe('Source-supported objective, or "To be confirmed".'),
    project_summary: z
      .string()
      .describe('Summary built strictly from confirmed facts.'),
    target_audience: z
      .string()
      .describe('Explicit target audience, or "To be confirmed".'),
    platform: z
      .string()
      .describe('Explicit target platform, or "To be confirmed".'),
  }),
  items: z.array(AuditItemExtractionSchema),
  missing_information: z.array(MissingItemExtractionSchema),
  vague_terms: z.array(VagueTermExtractionSchema),
  draft_brief: z.object({
    confirmed_scope: z.array(BriefConfirmedItemSchema),
    open_decisions: z.array(BriefOpenDecisionSchema),
    to_be_confirmed: z.array(BriefTbcItemSchema),
  }),
  deliverables: z.array(DeliverableExtractionSchema),
  clarification_questions: z.array(ClarificationQuestionExtractionSchema),
});

export type RawAiExtraction = z.infer<typeof AiExtractionResponseSchema>;
