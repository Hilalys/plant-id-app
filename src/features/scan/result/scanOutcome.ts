import type { PhotoQuality, Prediction } from '@/lib/model';
import type { ScanModeId } from '../scanModeList';

/** What the scan screen hands to the result screen (kept in scanStore). */
export type ScanOutcome = {
  /** The first photo, shown on the result. */
  readonly photo: Blob;
  /** Which mode scanned it; without one, Identify. */
  readonly mode?: ScanModeId;
  /** How many photos the answer combines (Multiple mode); without one, 1. */
  readonly photoCount?: number;
  readonly predictions: readonly Prediction[];
  readonly confident: boolean;
  readonly quality: PhotoQuality;
};

export type ResultView =
  | { readonly kind: 'match'; readonly prediction: Prediction }
  | { readonly kind: 'matches' }
  | { readonly kind: 'none' };

/**
 * When the best guess leads the next one by less than this, the two look
 * alike to the model, so the screen lists the candidates instead of picking
 * one (Scan_result_multiple; Hick's law: alternatives only when close). The
 * model card shows precision rising with a 0.25 margin.
 */
export const CLOSE_MARGIN = 0.25;

/**
 * Which result screen to show. `view=matches` lists the candidates; `match`
 * shows one the person picked. Without either, the model's answer decides.
 */
export function resultView(outcome: ScanOutcome, params: URLSearchParams): ResultView {
  const picked = outcome.predictions.find((p) => p.label === params.get('match'));
  if (picked) return { kind: 'match', prediction: picked };
  if (params.get('view') === 'matches' && outcome.predictions.length > 0) {
    return { kind: 'matches' };
  }

  const [best, second] = outcome.predictions;
  if (!outcome.confident || !best) return { kind: 'none' };
  if (second && best.score - second.score < CLOSE_MARGIN) return { kind: 'matches' };
  return { kind: 'match', prediction: best };
}
