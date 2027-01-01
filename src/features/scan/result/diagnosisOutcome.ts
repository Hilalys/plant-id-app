import { conditionForLabel, cropForLabel, cropKey } from '@/data/leafConditions';
import type { DiagnoseCrop, LeafCondition } from '@/data/leafConditions';
import { parseLeafLabel } from '@/lib/model';
import type { Prediction } from '@/lib/model';
import type { ScanOutcome } from './scanOutcome';

/** A problem is listed from this probability up, at most {@link MAX_CONDITIONS}. */
export const CONDITION_MIN = 0.1;
export const MAX_CONDITIONS = 4;

/** From this health score up the bar is green ("healthy"), below it red. */
export const HEALTHY_FROM = 50;

export type Verdict = 'healthy' | 'sick';

export type PossibleCondition = {
  readonly prediction: Prediction;
  /** Our notes; every sick label has some (leafConditions.test.ts). */
  readonly condition: LeafCondition;
};

export type Diagnosis = {
  /** The crop the leaf most likely belongs to, by all its labels together. */
  readonly crop: DiagnoseCrop | undefined;
  /** 0 to 100: the model's belief, over all its labels, that the leaf is healthy. */
  readonly healthScore: number;
  readonly verdict: Verdict;
  /** Most likely first. */
  readonly conditions: readonly PossibleCondition[];
};

function likeliestCrop(predictions: readonly Prediction[]): DiagnoseCrop | undefined {
  const sums = new Map<string, number>();
  for (const p of predictions)
    sums.set(cropKey(p.label), (sums.get(cropKey(p.label)) ?? 0) + p.score);
  let best: string | undefined;
  for (const [key, sum] of sums) if (best === undefined || sum > (sums.get(best) ?? 0)) best = key;
  return best === undefined ? undefined : cropForLabel(`${best}___`);
}

/**
 * Hilal's `Diagnose define` frames: the plant, a health score out of
 * 100 with the number of problems, then the problems. The 38 labels are 12
 * "healthy" ones and 26 problems; the score is the share on the healthy side.
 */
export function diagnose(predictions: readonly Prediction[]): Diagnosis {
  const total = predictions.reduce((sum, p) => sum + p.score, 0);
  const healthy = predictions
    .filter((p) => parseLeafLabel(p.label).healthy)
    .reduce((sum, p) => sum + p.score, 0);
  const healthScore = total > 0 ? Math.round((healthy / total) * 100) : 0;
  const conditions = [...predictions]
    .filter((p) => !parseLeafLabel(p.label).healthy && p.score >= CONDITION_MIN)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CONDITIONS)
    .flatMap((prediction) => {
      const condition = conditionForLabel(prediction.label);
      return condition ? [{ prediction, condition }] : [];
    });
  return {
    crop: likeliestCrop(predictions),
    healthScore,
    verdict: healthScore >= HEALTHY_FROM ? 'healthy' : 'sick',
    conditions,
  };
}

/** "Health score 45 (4 Problems)", as in the frame. */
export function healthScoreText({ healthScore, conditions }: Diagnosis): string {
  const count = conditions.length;
  return `Health score ${healthScore} (${count} ${count === 1 ? 'Problem' : 'Problems'})`;
}

/** The two lines of the scan screen's card, and what the result announces. */
export function diagnosisCardText(outcome: ScanOutcome): { title: string; detail: string } {
  const diagnosis = diagnose(outcome.predictions);
  return { title: diagnosis.crop?.name ?? 'Plant', detail: healthScoreText(diagnosis) };
}

export function diagnosisSummary(outcome: ScanOutcome): string {
  const { title, detail } = diagnosisCardText(outcome);
  return `${title}. ${detail}.`;
}

/** What Scan History keeps: the likeliest label of the likeliest crop, and the score (0–1). */
export function diagnosisHistory(
  predictions: readonly Prediction[],
): { label: string; score: number } | undefined {
  const diagnosis = diagnose(predictions);
  const best = [...predictions]
    .sort((a, b) => b.score - a.score)
    .find((p) => cropForLabel(p.label)?.name === diagnosis.crop?.name);
  return best && { label: best.label, score: diagnosis.healthScore / 100 };
}
