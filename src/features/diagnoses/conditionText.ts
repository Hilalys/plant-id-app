import { causeWords, conditionTitle, severityWords } from '@/data/leafConditions';
import type { LeafCondition } from '@/data/leafConditions';

const causeExplained: Record<LeafCondition['cause'], string> = {
  fungus:
    'Fungi spread by tiny spores, carried by wind, rain splashes and hands. They grow fastest when leaves stay wet.',
  'water-mould':
    'Water molds behave like fungi and love cool, wet weather. They can spread through a whole bed in a few days.',
  bacteria:
    'Bacteria get in through small wounds and leaf pores, and spread in splashing water and on tools.',
  virus:
    'Viruses live inside the plant and can’t be cured. Insects such as whiteflies and aphids, or hands and tools, carry them from plant to plant.',
  pest: 'Tiny pests feed on the leaves, often underneath, where they are easy to miss.',
};

const severityExplained: Record<LeafCondition['severity'], string> = {
  mild: 'It usually spoils how the plant looks more than how it grows.',
  moderate: 'Left alone, it weakens the plant and costs part of the harvest.',
  severe: 'It can kill plants or ruin a harvest quickly, so act early.',
};

/** The Overview tab of `Diagnose define`, built from our notes on the condition. */
export function conditionOverview(condition: LeafCondition): string[] {
  return [
    `${conditionTitle(condition)} is a problem the Diagnose check knows on ${condition.crop.toLowerCase()} leaves. ${causeWords(condition.cause)}.`,
    causeExplained[condition.cause],
    `Severity: ${severityWords(condition.severity)}. ${severityExplained[condition.severity]}`,
  ];
}
