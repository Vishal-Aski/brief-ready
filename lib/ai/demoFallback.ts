import type { RawAiExtraction } from '@/lib/ai/schema';
import { detectVagueTerms } from '@/lib/analysis/vagueTerms';

export const SAMPLE_CLIENT_REQUEST = `Hi team,

We need you to build a modern e-commerce website quickly for our retail brand. It should have online payment options, a clean product catalog, and an admin dashboard to manage orders.

The site needs to be user-friendly, responsive, and easy to use ASAP. Let us know how fast you can launch and share a quote.`;

/**
 * Fixed illustrative sample extraction for SAMPLE_CLIENT_REQUEST.
 * Every verbatim_quote is an exact character-for-character substring of SAMPLE_CLIENT_REQUEST
 * and still undergoes deterministic Stage-2 verification.
 */
export const DEMO_SAMPLE_EXTRACTION: RawAiExtraction = {
  analysis_summary:
    'The client requested an e-commerce website with online payment options, a product catalog, and an order-management admin dashboard, while key scope parameters such as timeline, budget, payment gateways, page count, and content ownership remain unspecified.',
  project_overview: {
    project_name: 'To be confirmed',
    objective:
      'Build an e-commerce website for the client’s retail brand with online payment options, a product catalog, and an admin dashboard to manage orders.',
    project_summary:
      'Client requested an e-commerce storefront with a product catalog, online payment support, and an admin dashboard for order management. Design direction, exact timeline, budget, payment gateways, and asset ownership are still To be confirmed.',
    target_audience: 'To be confirmed',
    platform: 'Web (e-commerce website; browser/device matrix To be confirmed)',
  },
  items: [
    {
      item_id: 'R001',
      category: 'project_objective',
      statement: 'Build an e-commerce website for the client’s retail brand.',
      status: 'confirmed',
      verbatim_quote: 'build a modern e-commerce website quickly for our retail brand',
      risk_note:
        'Core website objective is confirmed, though specific product types and storefront page count remain undefined.',
      related_question: null,
    },
    {
      item_id: 'R002',
      category: 'platforms_and_integrations',
      statement: 'Online payment support must be included.',
      status: 'confirmed',
      verbatim_quote: 'It should have online payment options',
      risk_note:
        'Online payment capability is requested, but specific gateways, currencies, and tax rules are not named.',
      related_question:
        'Which specific payment gateways and currencies must be supported (e.g., Razorpay, Stripe, UPI, cards)?',
    },
    {
      item_id: 'R003',
      category: 'features_and_functionality',
      statement: 'A product catalog is required on the storefront.',
      status: 'confirmed',
      verbatim_quote: 'a clean product catalog',
      risk_note:
        'Catalog size, variants (sizes/colors), filtering, and search requirements are unspecified.',
      related_question:
        'Approximately how many products/SKUs will launch initially, and do products require variants, search, or category filters?',
    },
    {
      item_id: 'R004',
      category: 'features_and_functionality',
      statement: 'An admin dashboard to manage orders is required.',
      status: 'confirmed',
      verbatim_quote: 'an admin dashboard to manage orders',
      risk_note:
        'Order management is confirmed, while role permissions, inventory editing, refunds, and analytics remain open.',
      related_question:
        'Beyond managing orders, what actions must the admin dashboard support (inventory updates, refunds, user roles, or reports)?',
    },
    {
      item_id: 'R005',
      category: 'design_requirements',
      statement:
        'Visual style is described as "modern" and "clean" without brand guidelines or design references.',
      status: 'unclear',
      verbatim_quote: 'modern e-commerce website',
      risk_note:
        'Subjective aesthetic descriptions can lead to major layout rework if client expectations differ.',
      related_question:
        'Do you have brand guidelines, logos, or 2-3 reference websites illustrating the modern design style you prefer?',
    },
    {
      item_id: 'R006',
      category: 'design_requirements',
      statement:
        'Usability and responsiveness expectations ("user-friendly, responsive, and easy to use") lack device matrix and accessibility targets.',
      status: 'unclear',
      verbatim_quote: 'user-friendly, responsive, and easy to use',
      risk_note:
        'Device breakpoints, mobile checkout priorities, and accessibility standards remain unverified.',
      related_question:
        'Which target devices, browsers, or accessibility standards (such as WCAG AA) should be covered in testing?',
    },
    {
      item_id: 'R007',
      category: 'timeline',
      statement:
        'Urgency is expressed via "quickly" and "ASAP" with no concrete delivery date or milestones.',
      status: 'unclear',
      verbatim_quote: 'easy to use ASAP. Let us know how fast you can launch',
      risk_note:
        'Subjective urgency phrases often mask incompatible launch expectations.',
      related_question:
        'What is your target delivery date, and are there hard launch milestones?',
    },
  ],
  missing_information: [
    {
      item_id: 'M001',
      category: 'timeline',
      requirement: 'Exact delivery deadline and milestone schedule',
      status: 'missing',
      verbatim_quote: null,
      risk_note:
        'Cannot reliably plan sprints or quote rush turnaround without a target calendar date.',
      clarification_question:
        'What is the exact expected project delivery date or launch window?',
    },
    {
      item_id: 'M002',
      category: 'budget',
      requirement: 'Allocated project budget range',
      status: 'missing',
      verbatim_quote: null,
      risk_note:
        'Architecture choices (custom build vs. storefront platform, paid integrations) depend directly on budget.',
      clarification_question:
        'What budget range has been allocated for development and recurring third-party services?',
    },
    {
      item_id: 'M003',
      category: 'content_and_assets',
      requirement: 'Ownership of product images, copywriting, and legal policies',
      status: 'missing',
      verbatim_quote: null,
      risk_note:
        'Launch frequently stalls when copywriting and product photography responsibilities are assumed rather than assigned.',
      clarification_question:
        'Will you provide all product photos, descriptions, pricing data, and legal policy pages, or do you need content creation?',
    },
    {
      item_id: 'M004',
      category: 'deliverables',
      requirement: 'Exact number of storefront pages and static routes',
      status: 'missing',
      verbatim_quote: null,
      risk_note:
        'Undefined page count creates direct scope creep during UI design and frontend build.',
      clarification_question:
        'How many storefront pages are expected (e.g., Home, Catalog, Product Detail, Cart, Checkout, About, Contact)?',
    },
    {
      item_id: 'M005',
      category: 'responsibilities',
      requirement: 'Domain, hosting, SSL, and post-launch maintenance ownership',
      status: 'missing',
      verbatim_quote: null,
      risk_note:
        'Unclear infrastructure and support boundaries can lead to unpaid ongoing operational tasks.',
      clarification_question:
        'Who will manage domain registration, hosting setup, and post-launch maintenance?',
    },
    {
      item_id: 'M006',
      category: 'acceptance_criteria',
      requirement: 'Definition of done and user acceptance criteria',
      status: 'missing',
      verbatim_quote: null,
      risk_note:
        'Final sign-off and milestone billing require objective completion criteria.',
      clarification_question:
        'What specific test flows or benchmarks define successful completion and sign-off for launch?',
    },
  ],
  vague_terms: [],
  draft_brief: {
    confirmed_scope: [
      {
        statement: 'E-commerce website built for the client’s retail brand.',
        linked_item_id: 'R001',
        scope_bucket: 'functionalities',
      },
      {
        statement: 'Online payment options integrated into checkout.',
        linked_item_id: 'R002',
        scope_bucket: 'technical_requirements',
      },
      {
        statement: 'Storefront product catalog.',
        linked_item_id: 'R003',
        scope_bucket: 'functionalities',
      },
      {
        statement: 'Admin dashboard supporting order management.',
        linked_item_id: 'R004',
        scope_bucket: 'deliverables',
      },
    ],
    open_decisions: [
      {
        statement: 'Visual direction ("modern", "clean") lacks design references.',
        linked_item_id: 'R005',
        required_decision:
          'Confirm brand palette, design references, and layout expectations.',
      },
      {
        statement:
          'Usability and responsiveness ("user-friendly, responsive, and easy to use") lack breakpoint and accessibility targets.',
        linked_item_id: 'R006',
        required_decision:
          'Define supported devices/browsers and accessibility requirements.',
      },
      {
        statement: 'Delivery urgency ("quickly", "ASAP") has no calendar date.',
        linked_item_id: 'R007',
        required_decision:
          'Lock concrete delivery deadline and milestone review schedule.',
      },
    ],
    to_be_confirmed: [
      {
        label: 'Delivery deadline & launch milestones',
        category: 'timeline',
        linked_item_id: 'M001',
        risk_note: 'Required before quoting timeline and sprint commitment.',
      },
      {
        label: 'Approved budget range',
        category: 'budget',
        linked_item_id: 'M002',
        risk_note: 'Determines technical approach and integration scope.',
      },
      {
        label: 'Specific payment gateways (e.g., Stripe, Razorpay, PayPal)',
        category: 'platforms_and_integrations',
        linked_item_id: 'R002',
        risk_note: 'Gateway fees, regional support, and webhooks vary.',
      },
      {
        label: 'Content, product photography & legal policy ownership',
        category: 'content_and_assets',
        linked_item_id: 'M003',
        risk_note: 'Prevents content-blocked launch delays.',
      },
      {
        label: 'Hosting, domain & maintenance responsibility',
        category: 'responsibilities',
        linked_item_id: 'M005',
        risk_note: 'Clarifies post-handover operational scope.',
      },
      {
        label: 'Acceptance criteria & sign-off checklist',
        category: 'acceptance_criteria',
        linked_item_id: 'M006',
        risk_note: 'Establishes objective completion rules.',
      },
    ],
  },
  deliverables: [
    {
      name: 'E-Commerce Storefront & Product Catalog',
      description:
        'Public web storefront displaying the retail product catalog (exact page count To be confirmed).',
      scope_group: 'confirmed',
      linked_item_id: 'R003',
    },
    {
      name: 'Online Payment Integration',
      description:
        'Checkout payment processing (specific payment gateway providers To be confirmed).',
      scope_group: 'confirmed',
      linked_item_id: 'R002',
    },
    {
      name: 'Admin Order Management Dashboard',
      description:
        'Administrative interface for reviewing and managing customer orders (additional admin modules To be confirmed).',
      scope_group: 'confirmed',
      linked_item_id: 'R004',
    },
    {
      name: 'Responsive Visual Design Alignment',
      description:
        'Visual styling and responsive breakpoints pending brand assets and design reference confirmation.',
      scope_group: 'unclear',
      linked_item_id: 'R005',
    },
    {
      name: 'Content & Product Data Population',
      description:
        'Suggested item requiring confirmation: clarify whether client supplies final product images, copy, and catalog CSV.',
      scope_group: 'suggested_tbc',
      linked_item_id: 'M003',
    },
    {
      name: 'Production Deployment & Handover Guide',
      description:
        'Suggested item requiring confirmation: confirm hosting environment, domain setup, and QA sign-off criteria.',
      scope_group: 'suggested_tbc',
      linked_item_id: 'M005',
    },
  ],
  clarification_questions: [
    {
      question_id: 'Q001',
      question: 'Which specific payment gateways and currencies must be supported?',
      priority: 'high',
      why_it_matters:
        'Gateway choice affects API integration scope, compliance, webhook handling, and transaction fees.',
      category: 'platforms_and_integrations',
      related_item_id: 'R002',
      related_requirement: 'Online payment support',
    },
    {
      question_id: 'Q002',
      question: 'What is the expected project delivery date and milestone schedule?',
      priority: 'high',
      why_it_matters:
        'Replaces ambiguous "quickly/ASAP" expectations with an achievable timeline.',
      category: 'timeline',
      related_item_id: 'M001',
      related_requirement: 'Delivery deadline',
    },
    {
      question_id: 'Q003',
      question:
        'What specific features should the admin dashboard include beyond order management?',
      priority: 'high',
      why_it_matters:
        'Defines whether inventory, refunds, coupons, analytics, or role-based permissions are in scope.',
      category: 'features_and_functionality',
      related_item_id: 'R004',
      related_requirement: 'Admin dashboard to manage orders',
    },
    {
      question_id: 'Q004',
      question: 'What budget range is allocated for development and third-party tools?',
      priority: 'high',
      why_it_matters:
        'Determines build architecture and prevents proposal mismatch.',
      category: 'budget',
      related_item_id: 'M002',
      related_requirement: 'Budget range',
    },
    {
      question_id: 'Q005',
      question: 'How many pages and product SKUs are expected for the initial launch?',
      priority: 'medium',
      why_it_matters:
        'Establishes clear UI and data-modeling boundaries before quoting.',
      category: 'deliverables',
      related_item_id: 'M004',
      related_requirement: 'Number of pages & catalog size',
    },
    {
      question_id: 'Q006',
      question:
        'Will you provide all website copy, product images, and brand assets?',
      priority: 'medium',
      why_it_matters:
        'Avoids project stalls waiting on photography or copywriting.',
      category: 'content_and_assets',
      related_item_id: 'M003',
      related_requirement: 'Content ownership',
    },
    {
      question_id: 'Q007',
      question:
        'Who is responsible for hosting, domain configuration, and post-launch maintenance?',
      priority: 'medium',
      why_it_matters:
        'Clarifies operational handover and ongoing support expectations.',
      category: 'responsibilities',
      related_item_id: 'M005',
      related_requirement: 'Hosting responsibility',
    },
    {
      question_id: 'Q008',
      question:
        'What measurable acceptance criteria define successful completion for launch sign-off?',
      priority: 'medium',
      why_it_matters:
        'Prevents open-ended revision loops at project completion.',
      category: 'acceptance_criteria',
      related_item_id: 'M006',
      related_requirement: 'Acceptance criteria',
    },
    {
      question_id: 'Q009',
      question:
        'Do you have any preferred design references or existing brand guidelines?',
      priority: 'low',
      why_it_matters:
        'Anchors subjective terms like "modern" and "clean" to concrete visual examples.',
      category: 'design_requirements',
      related_item_id: 'R005',
      related_requirement: 'Modern visual design',
    },
  ],
};

interface RulePattern {
  regex: RegExp;
  category: RawAiExtraction['items'][number]['category'];
  buildStatement: (match: string) => string;
  defaultStatus: 'confirmed' | 'unclear';
  riskNote: string;
  question: string | null;
  bucket: 'functionalities' | 'design_requirements' | 'technical_requirements' | 'deliverables';
  deliverableName: string;
}

const RULE_PATTERNS: RulePattern[] = [
  {
    regex: /\b(e-?commerce\s+(?:website|site|store|platform)|online\s+store|web\s*app(?:lication)?|mobile\s+app(?:lication)?|landing\s+page|website|web\s+portal)\b/i,
    category: 'project_objective',
    buildStatement: (m) => `Client mentioned building a ${m.toLowerCase()}.`,
    defaultStatus: 'confirmed',
    riskNote: 'Exact page count, target audience, and platform constraints require confirmation.',
    question: 'How many pages or core screens are expected in the initial release?',
    bucket: 'functionalities',
    deliverableName: 'Core Application / Website Build',
  },
  {
    regex: /\b(online\s+payments?|payment\s+(?:options?|gateways?|integration)|checkout|stripe|razorpay|paypal|upi|billing)\b/i,
    category: 'platforms_and_integrations',
    buildStatement: (m) => `Payment functionality ("${m}") is mentioned.`,
    defaultStatus: 'confirmed',
    riskNote: 'Specific payment providers, currencies, refunds, and tax rules must be confirmed.',
    question: 'Which specific payment gateways, currencies, and checkout flows are required?',
    bucket: 'technical_requirements',
    deliverableName: 'Payment Integration',
  },
  {
    regex: /\b(admin\s+(?:dashboard|panel|portal)|cms|back\s*office|management\s+dashboard)\b/i,
    category: 'features_and_functionality',
    buildStatement: (m) => `An administrative interface ("${m}") is requested.`,
    defaultStatus: 'confirmed',
    riskNote: 'Exact admin permissions, CRUD entities, exports, and analytics remain unspecified unless stated.',
    question: 'What exact actions, roles, and data views must the admin dashboard support?',
    bucket: 'deliverables',
    deliverableName: 'Admin Dashboard',
  },
  {
    regex: /\b(login|sign\s*up|authentication|user\s+accounts?|role-based\s+access|oauth)\b/i,
    category: 'features_and_functionality',
    buildStatement: (m) => `User authentication or account access ("${m}") is mentioned.`,
    defaultStatus: 'confirmed',
    riskNote: 'Authentication methods (email/password, OAuth, SSO, MFA) need confirmation.',
    question: 'Which login methods and user roles are required?',
    bucket: 'functionalities',
    deliverableName: 'User Authentication & Roles',
  },
  {
    regex: /\b(product\s+catalog|inventory|cart|wishlist|search|filter|booking|notifications?|email\s+alerts?|api\s+integration)\b/i,
    category: 'features_and_functionality',
    buildStatement: (m) => `Feature capability ("${m}") is referenced.`,
    defaultStatus: 'confirmed',
    riskNote: 'Functional rules, edge cases, and data volume remain to be confirmed.',
    question: 'What detailed workflow rules and data limits apply to this feature?',
    bucket: 'functionalities',
    deliverableName: 'Feature Module',
  },
];

/**
 * Conservative, transparent rule-based fallback used only when a user submits custom text
 * without an OPENAI_API_KEY configured. Never invents requirements; extracts only literal
 * substring matches and marks missing project parameters as To be confirmed.
 */
export function buildRuleBasedFallbackExtraction(
  sourceText: string
): RawAiExtraction {
  const items: RawAiExtraction['items'] = [];
  const confirmedScope: RawAiExtraction['draft_brief']['confirmed_scope'] = [];
  const openDecisions: RawAiExtraction['draft_brief']['open_decisions'] = [];
  const deliverables: RawAiExtraction['deliverables'] = [];
  const questions: RawAiExtraction['clarification_questions'] = [];
  const usedQuotes = new Set<string>();

  RULE_PATTERNS.forEach((rule) => {
    const match = rule.regex.exec(sourceText);
    if (!match) {
      return;
    }
    const exactQuote = match[0];
    if (usedQuotes.has(exactQuote)) {
      return;
    }
    usedQuotes.add(exactQuote);

    const itemId = `R${String(items.length + 1).padStart(3, '0')}`;
    const statement = rule.buildStatement(exactQuote);

    items.push({
      item_id: itemId,
      category: rule.category,
      statement,
      status: rule.defaultStatus,
      verbatim_quote: exactQuote,
      risk_note: rule.riskNote,
      related_question: rule.question,
    });

    if (rule.defaultStatus === 'confirmed') {
      confirmedScope.push({
        statement,
        linked_item_id: itemId,
        scope_bucket: rule.bucket,
      });
      deliverables.push({
        name: rule.deliverableName,
        description: `${statement} Specific sub-requirements To be confirmed.`,
        scope_group: 'confirmed',
        linked_item_id: itemId,
      });
    }

    if (rule.question) {
      questions.push({
        question_id: `Q${String(questions.length + 1).padStart(3, '0')}`,
        question: rule.question,
        priority:
          rule.category === 'platforms_and_integrations' ? 'high' : 'medium',
        why_it_matters: rule.riskNote,
        category: rule.category,
        related_item_id: itemId,
        related_requirement: statement,
      });
    }
  });

  // Convert deterministic vague terms into verified unclear audit items
  const vagueFindings = detectVagueTerms(sourceText);
  vagueFindings.slice(0, 6).forEach((finding) => {
    const itemId = `R${String(items.length + 1).padStart(3, '0')}`;
    const statement = `Subjective or unquantified term "${finding.term}" requires concrete definition.`;
    items.push({
      item_id: itemId,
      category:
        finding.category === 'timeline'
          ? 'timeline'
          : finding.category === 'budget'
            ? 'budget'
            : finding.category === 'technical'
              ? 'technical_constraints'
              : 'design_requirements',
      statement,
      status: 'unclear',
      verbatim_quote: finding.term,
      risk_note: finding.riskNote,
      related_question: finding.suggestedQuestion,
    });
    openDecisions.push({
      statement,
      linked_item_id: itemId,
      required_decision: finding.suggestedQuestion,
    });
  });

  const missingDefinitions: Array<{
    id: string;
    category: RawAiExtraction['missing_information'][number]['category'];
    requirement: string;
    risk: string;
    question: string;
    priority: 'high' | 'medium';
    checkRegex: RegExp;
  }> = [
    {
      id: 'M001',
      category: 'timeline',
      requirement: 'Exact delivery deadline and milestone dates',
      risk: 'Timeline commitment cannot be estimated without a concrete calendar date.',
      question: 'What is the exact target delivery date and milestone schedule?',
      priority: 'high',
      checkRegex: /\b(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|20\d{2}|deadline\s+is|\d+\s+(?:weeks?|days?|months?))\b/i,
    },
    {
      id: 'M002',
      category: 'budget',
      requirement: 'Budget range and commercial ceiling',
      risk: 'Technical architecture and third-party tool choices depend on budget.',
      question: 'What is your allocated budget range for this project?',
      priority: 'high',
      checkRegex: /(\$|₹|€|£|usd|inr|eur|budget\s+is\s+\d)/i,
    },
    {
      id: 'M003',
      category: 'deliverables',
      requirement: 'Page count and explicit scope boundaries',
      risk: 'Undefined page or screen count creates quoting uncertainty.',
      question: 'How many pages or screens are expected in the initial scope?',
      priority: 'medium',
      checkRegex: /\b\d+\s+(?:pages?|screens?|views?)\b/i,
    },
    {
      id: 'M004',
      category: 'content_and_assets',
      requirement: 'Content, branding, and media asset ownership',
      risk: 'Waiting on copy, images, or brand assets commonly delays delivery.',
      question: 'Who will supply final copy, branding assets, and product images?',
      priority: 'medium',
      checkRegex: /\b(we will provide (?:content|images|copy)|brand guidelines attached)\b/i,
    },
    {
      id: 'M005',
      category: 'responsibilities',
      requirement: 'Hosting, deployment, and maintenance responsibility',
      risk: 'Infrastructure ownership must be clarified before launch.',
      question: 'Who will manage hosting, domain setup, and ongoing maintenance?',
      priority: 'medium',
      checkRegex: /\b(hosted on|vercel|aws|netlify|our server)\b/i,
    },
    {
      id: 'M006',
      category: 'acceptance_criteria',
      requirement: 'Measurable acceptance criteria and testing scope',
      risk: 'Project sign-off becomes subjective without agreed acceptance checks.',
      question: 'What acceptance criteria and testing standards define project completion?',
      priority: 'medium',
      checkRegex: /\b(acceptance criteria|definition of done|wcag|lighthouse)\b/i,
    },
  ];

  const missingInformation: RawAiExtraction['missing_information'] = [];
  const toBeConfirmed: RawAiExtraction['draft_brief']['to_be_confirmed'] = [];

  for (const def of missingDefinitions) {
    if (def.checkRegex.test(sourceText)) {
      continue;
    }
    missingInformation.push({
      item_id: def.id,
      category: def.category,
      requirement: def.requirement,
      status: 'missing',
      verbatim_quote: null,
      risk_note: def.risk,
      clarification_question: def.question,
    });
    toBeConfirmed.push({
      label: def.requirement,
      category: def.category,
      linked_item_id: def.id,
      risk_note: def.risk,
    });
    questions.push({
      question_id: `Q${String(questions.length + 1).padStart(3, '0')}`,
      question: def.question,
      priority: def.priority,
      why_it_matters: def.risk,
      category: def.category,
      related_item_id: def.id,
      related_requirement: def.requirement,
    });
  }

  return {
    analysis_summary:
      items.length > 0
        ? `Rule-based fallback identified ${items.filter((i) => i.status === 'confirmed').length} keyword-matched literal requirement(s), ${items.filter((i) => i.status === 'unclear').length} vague term(s), and ${missingInformation.length} missing project parameter(s). Configure OPENAI_API_KEY for full semantic AI extraction.`
        : 'Rule-based fallback found no standard feature keywords; please review missing parameters and configure OPENAI_API_KEY for full semantic AI extraction.',
    project_overview: {
      project_name: 'To be confirmed',
      objective:
        items.find((i) => i.category === 'project_objective')?.statement ??
        'To be confirmed',
      project_summary:
        confirmedScope.length > 0
          ? confirmedScope.map((c) => c.statement).join(' ')
          : 'To be confirmed (configure OPENAI_API_KEY for full AI summary).',
      target_audience: 'To be confirmed',
      platform: 'To be confirmed',
    },
    items,
    missing_information: missingInformation,
    vague_terms: [],
    draft_brief: {
      confirmed_scope: confirmedScope,
      open_decisions: openDecisions,
      to_be_confirmed: toBeConfirmed,
    },
    deliverables,
    clarification_questions: questions,
  };
}
