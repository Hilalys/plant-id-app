import { checkPhotoQuality } from './photoQuality';
import type { PhotoQuality } from './photoQuality';
import { toModelInput } from './preprocess';
import { softmax, topK } from './topK';
import { MAX_PHOTOS } from './types';
import type { ClassifyRequest, ClassifyResponse, ModelStatus, PlantModel } from './types';

export const DEFAULT_TOP_K = 3;

/** A photo hint applies when any of the photos has the problem. */
export function combineQuality(qualities: readonly PhotoQuality[]): PhotoQuality {
  return {
    dark: qualities.some((quality) => quality.dark),
    blurry: qualities.some((quality) => quality.blurry),
  };
}

/**
 * Below this, the best guess isn't shown as an answer. Iris has no "not a
 * plant" class, so this is how photos without a clear plant are caught. On
 * its model card, at 0.5 it answers 75% of houseplant photos and is right
 * 82% of the time when it does. On the test photos
 * it separates the clear photos from the unclear one and the pie.
 */
export const MIN_CONFIDENCE = 0.5;

export interface ClassifierOptions {
  /**
   * Loads the model once, on the first request. Calls `onProgress` (0 to 1)
   * while downloading, when it knows the size.
   */
  readonly loadModel: (onProgress: (progress: number) => void) => Promise<PlantModel>;
  /** Told when the model starts loading, makes progress, is ready or fails. */
  readonly onStatus?: (status: ModelStatus) => void;
  /** Set when the model already returns probabilities instead of logits. */
  readonly outputsAreProbabilities?: boolean;
  /** Overrides {@link MIN_CONFIDENCE}. */
  readonly minConfidence?: number;
}

/**
 * Handles classify requests inside the Web Worker. Kept free of worker globals
 * so it can be tested directly.
 */
export function createClassifier(options: ClassifierOptions) {
  const minConfidence = options.minConfidence ?? MIN_CONFIDENCE;
  const report = options.onStatus ?? (() => {});
  let model: Promise<PlantModel> | undefined;

  function getModel(): Promise<PlantModel> {
    if (!model) {
      report({ state: 'loading', progress: null });
      model = options
        .loadModel((progress) => report({ state: 'loading', progress }))
        .then((loaded) => {
          report({ state: 'ready' });
          return loaded;
        })
        .catch((error: unknown) => {
          // Forget the failure so the next scan can try again (e.g. after going online).
          model = undefined;
          report({ state: 'failed' });
          throw error;
        });
    }
    return model;
  }

  /** Starts loading the model now; a failure is reported, and retried by the next scan. */
  async function preload(): Promise<void> {
    await getModel().catch(() => undefined);
  }

  async function classify(request: ClassifyRequest): Promise<ClassifyResponse> {
    try {
      if (request.photos.length === 0 || request.photos.length > MAX_PHOTOS) {
        throw new RangeError(`Send 1 to ${MAX_PHOTOS} photos, not ${request.photos.length}.`);
      }
      const loaded = await getModel();

      // Several photos of one subject: average the probabilities. Views that
      // agree reinforce each other; one odd angle counts for less.
      const sum = new Float32Array(loaded.labels.length);
      for (const photo of request.photos) {
        const output = await loaded.predict(toModelInput(photo, loaded.inputSpec));
        const probabilities = options.outputsAreProbabilities ? output : softmax(output);
        for (let i = 0; i < sum.length; i++) sum[i] = (sum[i] ?? 0) + (probabilities[i] ?? 0);
      }
      const probabilities = sum.map((value) => value / request.photos.length);

      const count = Math.max(0, Math.floor(request.topK ?? DEFAULT_TOP_K));
      const predictions = topK(probabilities, loaded.labels, count);
      const best = predictions[0] ?? topK(probabilities, loaded.labels, 1)[0];
      const confident = best !== undefined && best.score >= minConfidence;

      const quality = combineQuality(request.photos.map(checkPhotoQuality));

      return { type: 'result', id: request.id, predictions, confident, quality };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The plant model failed.';
      return { type: 'error', id: request.id, message };
    }
  }

  return { classify, preload };
}
