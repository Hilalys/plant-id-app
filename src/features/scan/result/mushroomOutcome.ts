import { mushroomName } from '@/data/mushrooms';
import type { Prediction } from '@/lib/model';
import type { ScanOutcome } from './scanOutcome';

/** The words for a named mushroom: never more than "Possible". */
export const MUSHROOM_MATCH_WORDS = 'Possible match';

/**
 * The one mushroom a mushroom scan names, or undefined when the model
 * wasn't sure enough. There is no "pick from close matches" for
 * mushrooms: below the bar nothing is named.
 */
export function mushroomAnswer(outcome: ScanOutcome): Prediction | undefined {
  return outcome.confident ? outcome.predictions[0] : undefined;
}

/** What the result screen announces, and the scan screen's card says. */
export function mushroomCardText(outcome: ScanOutcome): { title: string; detail: string } {
  const answer = mushroomAnswer(outcome);
  if (!answer) return { title: "We're not sure what this is", detail: "Don't eat or touch it" };
  return {
    title: mushroomName(answer.label).name,
    detail: `${MUSHROOM_MATCH_WORDS}. Don't eat or touch it`,
  };
}

export function mushroomSummary(outcome: ScanOutcome): string {
  const { title, detail } = mushroomCardText(outcome);
  return `${title}. ${detail}.`;
}
