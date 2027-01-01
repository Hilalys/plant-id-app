import { MIN_CONFIDENCE } from '@/lib/model';
import type { PhotoQuality } from '@/lib/model';
import { diagnosisCardText } from './result/diagnosisOutcome';
import { mushroomCardText } from './result/mushroomOutcome';
import { resultView } from './result/scanOutcome';
import type { ScanOutcome } from './result/scanOutcome';
import { nameMatch } from './plantNames';
import type { Identification } from './useIdentification';

/** From here a match reads "Likely" (about 89% right, per the model card). */
const LIKELY = 0.7;

/**
 * Confidence in words, never numbers. The steps follow the model
 * card: when the best guess is 90% or more it is right about 95% of the
 * time, at 70% about 89%, at 50% about 82%.
 */
export function confidenceWords(score: number): string {
  if (score >= 0.9) return 'Very likely';
  if (score >= LIKELY) return 'Likely';
  if (score >= MIN_CONFIDENCE) return 'Possible';
  if (score >= 0.2) return 'Less likely';
  return 'Unlikely';
}

/**
 * What to change for a better scan. Pass the answer's `score` on a
 * match screen: from "Likely" (70%) up there's no advice, as the answer is
 * good even if the photo isn't; below that, a closer photo usually helps.
 * Without a score (not sure, or close matches) only photo problems count.
 */
export function photoTip(quality: PhotoQuality, score?: number): string | undefined {
  if (score !== undefined && score >= LIKELY) return undefined;
  if (quality.dark) return 'Your photo looks dark. Move to brighter light and try again.';
  if (quality.blurry) {
    return 'Your photo looks blurry. Hold still and let the camera focus on a leaf before you take it.';
  }
  if (score !== undefined) {
    return 'For a surer answer, take a closer photo of one leaf in good light.';
  }
  return undefined;
}

/** What the live region says when the scan state changes. */
export function identificationAnnouncement(state: Identification): string {
  switch (state.status) {
    case 'idle':
      return 'Photo ready.';
    case 'working':
      return 'Identifying your photo.';
    case 'failed':
      return state.offline
        ? "You're offline. Identification didn't work."
        : "Identification didn't work.";
    case 'done':
      return 'Opening the result.';
  }
}

/** The two lines of the card, worded like the result screen it opens. */
export function resultCardText(outcome: ScanOutcome): { title: string; detail: string } {
  if (outcome.mode === 'mushroom') return mushroomCardText(outcome);
  if (outcome.mode === 'diagnose') return diagnosisCardText(outcome);
  const view = resultView(outcome, new URLSearchParams());
  const best = outcome.predictions[0];
  if (view.kind === 'match') {
    return {
      title: nameMatch(view.prediction.label).name,
      detail: `${confidenceWords(view.prediction.score)} match`,
    };
  }
  if (view.kind === 'matches' && best) {
    return { title: nameMatch(best.label).name, detail: 'A few plants look alike' };
  }
  return { title: "We're not sure what this is", detail: 'See possible matches' };
}
