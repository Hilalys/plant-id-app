import { createClassifierClient } from './client';
import { DISEASE_CLASSES } from './plantVillage';
import { centerSquare } from './preprocess';
import type { ClassifyResponse, ModelKind, ModelStatus, Pixels, WorkerMessage } from './types';

/** Matches the model's `source_size`: the worker gets this, not the full photo. */
export const PHOTO_SIZE = 448;

/**
 * Shrinks a photo to its center square at {@link PHOTO_SIZE} with the
 * browser's own scaler (fast and smooth), so a 12-megapixel camera photo
 * never has to be copied to the worker. Honors the photo's EXIF rotation.
 */
export async function photoToPixels(photo: Blob, size = PHOTO_SIZE): Promise<Pixels> {
  const bitmap = await createImageBitmap(photo, { imageOrientation: 'from-image' });
  try {
    const crop = centerSquare(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('This browser cannot read photos.');
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, crop.x, crop.y, crop.size, crop.size, 0, 0, size, size);
    return context.getImageData(0, 0, size, size);
  } finally {
    bitmap.close();
  }
}

let classify: ReturnType<typeof createClassifierClient> | undefined;
let worker: Worker | undefined;
const statuses: Record<ModelKind, ModelStatus> = {
  plant: { state: 'idle' },
  mushroom: { state: 'idle' },
  disease: { state: 'idle' },
};
const listeners = new Set<() => void>();

function setStatus(model: ModelKind, next: ModelStatus) {
  statuses[model] = next;
  listeners.forEach((listener) => listener());
}

/** One worker for the whole app, started on the first scan (or by {@link prepareIdentifier}). */
function getWorker(): Worker {
  if (!worker) {
    // The build makes a classic worker, which the model runtime needs. Vite
    // serves workers as ES modules in development, so there it's a module
    // worker with a stand-in for `importScripts` (see classifier.worker.ts).
    worker = import.meta.env.DEV
      ? new Worker(new URL('./classifier.worker.ts', import.meta.url), { type: 'module' })
      : new Worker(new URL('./classifier.worker.ts', import.meta.url));
    worker.addEventListener('message', (event: MessageEvent<WorkerMessage>) => {
      if (event.data.type === 'status') setStatus(event.data.model, event.data.status);
    });
    worker.postMessage({
      type: 'init',
      assetsUrl: new URL(import.meta.env.BASE_URL, document.baseURI).href,
    });
  }
  return worker;
}

function getClassifier() {
  classify ??= createClassifierClient(getWorker());
  return classify;
}

/**
 * Starts loading a model before the first photo (the scan screen calls this
 * when a mode opens), so slow devices and connections wait less, and a scan
 * still works if the connection drops after the screen opened.
 */
export function prepareIdentifier(model: ModelKind = 'plant'): void {
  // Without workers (very old browsers, test environments) there's nothing
  // to prepare; a scan then fails politely with "Try again".
  if (typeof Worker === 'undefined') return;
  const state = statuses[model].state;
  if (state === 'idle' || state === 'failed') {
    getWorker().postMessage({ type: 'preload', model });
  }
}

/**
 * A model's loading status, for `useSyncExternalStore`: subscribe returns an
 * unsubscribe function; the snapshot only changes when the status does.
 */
export interface ModelStatusSource {
  subscribe(listener: () => void): () => void;
  getSnapshot(): ModelStatus;
  prepare(): void;
}

function statusSource(model: ModelKind): ModelStatusSource {
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => statuses[model],
    prepare: () => prepareIdentifier(model),
  };
}

/** One stable source per model, so React keeps its subscription. */
export const modelStatuses: Record<ModelKind, ModelStatusSource> = {
  plant: statusSource('plant'),
  mushroom: statusSource('mushroom'),
  disease: statusSource('disease'),
};

/** The plant model's status (Identify and Multiple). */
export const modelStatus = modelStatuses.plant;

/**
 * How many answers each model sends back. Diagnose needs every label, so
 * the result can add up all the "healthy" ones against all the problems.
 */
const answersFor: Partial<Record<ModelKind, number>> = { disease: DISEASE_CLASSES };

/** Identifies what's in one to three photos of the same subject, on this device. */
export async function identifyPhotos(
  model: ModelKind,
  photos: readonly Blob[],
): Promise<ClassifyResponse> {
  const pixels = await Promise.all(photos.map((photo) => photoToPixels(photo)));
  return getClassifier()(model, pixels, answersFor[model]);
}

/** Identifies the plant in a photo, on this device. */
export function identifyPhoto(photo: Blob): Promise<ClassifyResponse> {
  return identifyPhotos('plant', [photo]);
}
