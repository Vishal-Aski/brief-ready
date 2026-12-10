import {
  CATEGORY_LABELS,
  type BriefEntry,
  type ClarificationQuestion,
  type DeliverableItem,
  type NormalizedAnalysisResult,
} from '@/lib/types';

function formatBriefEntriesMarkdown(entries: BriefEntry[]): string[] {
  if (entries.length === 0) {
    return ['- To be confirmed (no confirmed items in this category yet)'];
  }
  return entries.map((entry) => {
    const provenanceTag = entry.isUserEdited
      ? '[User Edited]'
      : entry.evidenceQuote
        ? `[Verified Evidence: "${entry.evidenceQuote}"]`
        : '[To be confirmed]';
    const notePart = entry.note?.trim() ? ` — Note: ${entry.note.trim()}` : '';
    return `- ${entry.text} ${provenanceTag}${notePart}`;
  });
}

function formatDeliverableGroupLabel(
  group: DeliverableItem['scopeGroup']
): string {
  switch (group) {
    case 'confirmed':
      return 'Confirmed';
    case 'unclear':
      return 'Unclear (Needs Clarification)';
    case 'suggested_tbc':
      return 'Suggested — To Be Confirmed';
    case 'user_added':
      return 'User Added';
  }
}

export function exportProjectBriefToMarkdown(
  result: NormalizedAnalysisResult
): string {
  const { draftBrief, deliverables, clarificationQuestions, metadata } = result;
  const overview = draftBrief.projectOverview;
  const lines: string[] = [];

  lines.push(`# Project Brief: ${overview.projectName}`);
  lines.push('');
  lines.push(`> **Analysis Mode:** ${metadata.modeLabel}`);
  lines.push(`> **Generated:** ${metadata.analyzedAt}`);
  lines.push('');

  lines.push('## Project Overview');
  lines.push(
    `- **Project Name:** ${overview.projectName}${overview.isUserEdited.projectName ? ' *(User Edited)*' : ''}`
  );
  lines.push(
    `- **Project Objective:** ${overview.projectObjective}${overview.isUserEdited.projectObjective ? ' *(User Edited)*' : ''}`
  );
  lines.push(
    `- **Project Summary:** ${overview.projectSummary}${overview.isUserEdited.projectSummary ? ' *(User Edited)*' : ''}`
  );
  lines.push(
    `- **Target Audience:** ${overview.targetAudience}${overview.isUserEdited.targetAudience ? ' *(User Edited)*' : ''}`
  );
  lines.push(
    `- **Platform:** ${overview.platform}${overview.isUserEdited.platform ? ' *(User Edited)*' : ''}`
  );
  lines.push('');

  lines.push('## Confirmed Project Scope');
  lines.push('### Confirmed Functionalities');
  lines.push(
    ...formatBriefEntriesMarkdown(draftBrief.confirmedScope.functionalities)
  );
  lines.push('');
  lines.push('### Confirmed Design Requirements');
  lines.push(
    ...formatBriefEntriesMarkdown(draftBrief.confirmedScope.designRequirements)
  );
  lines.push('');
  lines.push('### Confirmed Technical Requirements');
  lines.push(
    ...formatBriefEntriesMarkdown(
      draftBrief.confirmedScope.technicalRequirements
    )
  );
  lines.push('');
  lines.push('### Confirmed Deliverables');
  lines.push(
    ...formatBriefEntriesMarkdown(draftBrief.confirmedScope.deliverables)
  );
  lines.push('');

  lines.push('## Open Decisions');
  if (draftBrief.openDecisions.length === 0) {
    lines.push('- None identified.');
  } else {
    for (const decision of draftBrief.openDecisions) {
      const origin = decision.isUserEdited
        ? '[User Edited]'
        : `[Source Quote: "${decision.evidenceQuote}"]`;
      lines.push(
        `- **${decision.statement}** ${origin}\n  - Required decision: ${decision.requiredDecision}`
      );
    }
  }
  lines.push('');

  lines.push('## Missing Information (To Be Confirmed)');
  if (draftBrief.missingInformation.length === 0) {
    lines.push('- None identified.');
  } else {
    for (const missing of draftBrief.missingInformation) {
      const tag = missing.isUserEdited ? ' *(User Edited)*' : '';
      lines.push(
        `- **${missing.label}** (${CATEGORY_LABELS[missing.category]}): ${missing.value}${tag} — ${missing.riskNote}`
      );
    }
  }
  lines.push('');

  lines.push('## Project Deliverables Checklist');
  if (deliverables.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    for (const item of deliverables) {
      const box = item.completed ? '[x]' : '[ ]';
      const status = formatDeliverableGroupLabel(item.scopeGroup);
      const evidence =
        !item.isUserEdited && item.evidenceQuote
          ? ` | Evidence: "${item.evidenceQuote}"`
          : item.isUserEdited
            ? ' | User Edited'
            : '';
      const notes = item.userNotes.trim()
        ? ` | Notes: ${item.userNotes.trim()}`
        : '';
      lines.push(
        `- ${box} **${item.name}** (${status}): ${item.description}${evidence}${notes}`
      );
    }
  }
  lines.push('');

  lines.push('## Client Clarification Questions');
  if (clarificationQuestions.length === 0) {
    lines.push('- No open clarification questions.');
  } else {
    lines.push(...formatQuestionsMarkdown(clarificationQuestions));
  }
  lines.push('');

  if (draftBrief.customNotes.trim().length > 0) {
    lines.push('## Reviewer Notes');
    lines.push(draftBrief.customNotes.trim());
    lines.push('');
  }

  lines.push('---');
  lines.push(
    '*Notice: BriefReady separates source-verified client statements from unconfirmed details marked "To be confirmed" and user edits.*'
  );

  return lines.join('\n');
}

function formatQuestionsMarkdown(questions: ClarificationQuestion[]): string[] {
  return questions.map((q, idx) => {
    const edited = q.isUserEdited ? ' *(User Edited)*' : '';
    return `${idx + 1}. **[${q.priority.toUpperCase()}]** ${q.question}${edited}\n   - Why it matters: ${q.whyItMatters}`;
  });
}
