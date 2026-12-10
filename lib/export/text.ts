import {
  CATEGORY_LABELS,
  type BriefEntry,
  type ClarificationQuestion,
  type NormalizedAnalysisResult,
} from '@/lib/types';

function formatBriefEntriesText(entries: BriefEntry[]): string[] {
  if (entries.length === 0) {
    return ['  - To be confirmed'];
  }
  return entries.map((entry) => {
    const provenance = entry.isUserEdited
      ? '[User Edited]'
      : entry.evidenceQuote
        ? `[Evidence: "${entry.evidenceQuote}"]`
        : '[To be confirmed]';
    return `  - ${entry.text} ${provenance}`;
  });
}

export function formatClarificationQuestionsForCopy(
  questions: ClarificationQuestion[],
  projectName?: string
): string {
  if (questions.length === 0) {
    return 'No clarification questions remaining.';
  }

  const headerTitle =
    projectName && projectName !== 'To be confirmed'
      ? `Clarification Questions — ${projectName}`
      : 'Project Clarification Questions';

  const lines: string[] = [
    headerTitle,
    'Before we finalize the scope, timeline, and quotation, could you please confirm the following details?',
    '',
  ];

  const grouped: Array<{ label: string; items: ClarificationQuestion[] }> = [
    {
      label: 'HIGH PRIORITY (Scope, Timeline, Integrations & Budget)',
      items: questions.filter((q) => q.priority === 'high'),
    },
    {
      label: 'MEDIUM PRIORITY (Content, Deliverables & Responsibilities)',
      items: questions.filter((q) => q.priority === 'medium'),
    },
    {
      label: 'LOW PRIORITY (Design References & Preferences)',
      items: questions.filter((q) => q.priority === 'low'),
    },
  ];

  let counter = 1;
  for (const group of grouped) {
    if (group.items.length === 0) {
      continue;
    }
    lines.push(group.label);
    for (const q of group.items) {
      lines.push(`${counter}. ${q.question}`);
      lines.push(`   Why it matters: ${q.whyItMatters}`);
      counter += 1;
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}

export function exportProjectBriefToText(
  result: NormalizedAnalysisResult
): string {
  const { draftBrief, deliverables, clarificationQuestions, metadata } = result;
  const overview = draftBrief.projectOverview;
  const lines: string[] = [];

  lines.push(`PROJECT BRIEF: ${overview.projectName.toUpperCase()}`);
  lines.push(`Mode: ${metadata.modeLabel}`);
  lines.push(`Generated: ${metadata.analyzedAt}`);
  lines.push('='.repeat(60));
  lines.push('');

  lines.push('1. PROJECT OVERVIEW');
  lines.push(`Project Name: ${overview.projectName}`);
  lines.push(`Project Objective: ${overview.projectObjective}`);
  lines.push(`Project Summary: ${overview.projectSummary}`);
  lines.push(`Target Audience: ${overview.targetAudience}`);
  lines.push(`Platform: ${overview.platform}`);
  lines.push('');

  lines.push('2. CONFIRMED PROJECT SCOPE');
  lines.push('Functionalities:');
  lines.push(...formatBriefEntriesText(draftBrief.confirmedScope.functionalities));
  lines.push('Design Requirements:');
  lines.push(
    ...formatBriefEntriesText(draftBrief.confirmedScope.designRequirements)
  );
  lines.push('Technical Requirements:');
  lines.push(
    ...formatBriefEntriesText(draftBrief.confirmedScope.technicalRequirements)
  );
  lines.push('Confirmed Deliverables:');
  lines.push(...formatBriefEntriesText(draftBrief.confirmedScope.deliverables));
  lines.push('');

  lines.push('3. OPEN DECISIONS (UNCLEAR ITEMS)');
  if (draftBrief.openDecisions.length === 0) {
    lines.push('  - None identified.');
  } else {
    for (const decision of draftBrief.openDecisions) {
      const origin = decision.isUserEdited
        ? '[User Edited]'
        : `[Quote: "${decision.evidenceQuote}"]`;
      lines.push(`  - ${decision.statement} ${origin}`);
      lines.push(`    Decision needed: ${decision.requiredDecision}`);
    }
  }
  lines.push('');

  lines.push('4. MISSING INFORMATION (TO BE CONFIRMED)');
  if (draftBrief.missingInformation.length === 0) {
    lines.push('  - None identified.');
  } else {
    for (const missing of draftBrief.missingInformation) {
      lines.push(
        `  - ${missing.label} (${CATEGORY_LABELS[missing.category]}): ${missing.value}`
      );
    }
  }
  lines.push('');

  lines.push('5. DELIVERABLES CHECKLIST');
  if (deliverables.length === 0) {
    lines.push('  - To be confirmed.');
  } else {
    for (const item of deliverables) {
      const status = item.completed ? '[DONE]' : '[OPEN]';
      lines.push(
        `  ${status} ${item.name} (${item.scopeGroup}): ${item.description}`
      );
    }
  }
  lines.push('');

  lines.push('6. CLIENT CLARIFICATION QUESTIONS');
  lines.push(
    formatClarificationQuestionsForCopy(
      clarificationQuestions,
      overview.projectName
    )
  );

  if (draftBrief.customNotes.trim()) {
    lines.push('');
    lines.push('7. REVIEWER NOTES');
    lines.push(draftBrief.customNotes.trim());
  }

  return lines.join('\n');
}
