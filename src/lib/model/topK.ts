import type { Prediction } from './types';

/** Turns raw scores into probabilities that add up to 1. Numerically stable. */
export function softmax(scores: ArrayLike<number>): Float32Array {
  const out = new Float32Array(scores.length);
  if (scores.length === 0) return out;

  let max = -Infinity;
  for (let i = 0; i < scores.length; i++) max = Math.max(max, scores[i] ?? -Infinity);

  let sum = 0;
  for (let i = 0; i < scores.length; i++) {
    const value = Math.exp((scores[i] ?? -Infinity) - max);
    out[i] = value;
    sum += value;
  }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] ?? 0) / sum;
  return out;
}

/**
 * The `k` most likely labels, best first. Ties keep label order so results
 * are stable between runs.
 */
export function topK(
  probabilities: ArrayLike<number>,
  labels: readonly string[],
  k: number,
): Prediction[] {
  if (probabilities.length !== labels.length) {
    throw new RangeError(
      `Got ${probabilities.length} scores for ${labels.length} labels; the model and label list do not match.`,
    );
  }
  const count = Math.max(0, Math.min(Math.floor(k), labels.length));

  return Array.from(labels, (label, index) => ({ label, score: probabilities[index] ?? 0 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}
