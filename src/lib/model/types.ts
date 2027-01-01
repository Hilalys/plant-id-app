/**
 * Shared types for on-device plant identification.
 * The UI and the Web Worker only talk through these messages, so the model
 * backend (TensorFlow.js, ONNX Runtime, a test fake) can change without
 * touching screens.
 */

import type { PhotoQuality } from './photoQuality';

/** RGBA pixels, the same shape as the browser's ImageData. */
export interface Pixels {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

/** The sizes the model was trained with (from its `model.json`). */
export interface InputSpec {
  /** The photo's center square is first scaled to this size. */
  readonly sourceSize: number;
  /** …then to this size… */
  readonly loadSize: number;
  /** …and the center of that, this big, goes into the model. */
  readonly inputSize: number;
}

/** One candidate answer. `score` is a probability between 0 and 1. */
export interface Prediction {
  readonly label: string;
  readonly score: number;
}

/** Anything that turns a preprocessed image into one score per label. */
export interface PlantModel {
  /** How photos are cropped and scaled before they go in. */
  readonly inputSpec: InputSpec;
  /** Name for each output index (the species' scientific name). */
  readonly labels: readonly string[];
  /** Raw outputs (logits or probabilities), one per label. */
  predict(input: Float32Array): Promise<Float32Array>;
}

/** Sent once when the worker starts: where the model and runtime files live. */
export type InitRequest = {
  readonly type: 'init';
  /** Absolute URL of the app's public folder, ending in `/`. */
  readonly assetsUrl: string;
};

/**
 * Which model answers: `plant` (Iris, species), `mushroom` (fungi species)
 * or `disease` (PlantVillage leaf conditions). Each loads on first use.
 */
export type ModelKind = 'plant' | 'mushroom' | 'disease';

/** Loads a model ahead of the first photo, so the first scan is quicker. */
export type PreloadRequest = { readonly type: 'preload'; readonly model: ModelKind };

/** Most photos one request can combine (Multiple mode: leaf, flower, whole plant). */
export const MAX_PHOTOS = 3;

export type ClassifyRequest = {
  readonly type: 'classify';
  readonly id: number;
  readonly model: ModelKind;
  /**
   * One to {@link MAX_PHOTOS} photos of the same subject. With more than one,
   * the model's probabilities are averaged, so views that agree reinforce
   * each other and a single odd angle counts for less.
   */
  readonly photos: readonly Pixels[];
  readonly topK?: number;
};

export type ClassifyResponse =
  | {
      readonly type: 'result';
      readonly id: number;
      readonly predictions: readonly Prediction[];
      /**
       * False when even the best guess is below the confidence threshold:
       * the photo may not show a plant, or not clearly enough.
       */
      readonly confident: boolean;
      /** Hints about the photo itself (dark, blurry) to explain a weak result. */
      readonly quality: PhotoQuality;
    }
  | { readonly type: 'error'; readonly id: number; readonly message: string };

/** Where the model is: not loaded yet, downloading, ready, or failed to load. */
export type ModelStatus =
  | { readonly state: 'idle' }
  /** `progress` runs from 0 to 1, or is null when the size isn't known. */
  | { readonly state: 'loading'; readonly progress: number | null }
  | { readonly state: 'ready' }
  | { readonly state: 'failed' };

/** Sent by the worker whenever a model's status changes. */
export type StatusMessage = {
  readonly type: 'status';
  readonly model: ModelKind;
  readonly status: ModelStatus;
};

export type WorkerRequest = InitRequest | PreloadRequest | ClassifyRequest;
export type WorkerMessage = ClassifyResponse | StatusMessage;
