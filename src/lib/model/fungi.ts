import { createLiteRtModel } from './litertModel';
import type { InputSpec, PlantModel } from './types';

/**
 * The mushroom model: mlgraham/species-classifier-fungi (Apache 2.0), the
 * full-integer file. 341 species, 160 px input, bytes in and out.
 */
export const FUNGI_PATH = 'model/fungi/';
export const FUNGI_FILES = { model: 'fungi_int8.tflite', labels: 'labels.txt' } as const;
export const FUNGI_CLASSES = 341;

/**
 * Below this a mushroom scan says "not sure" instead of naming anything.
 * Measured on real photos: at 50% one in four answers was wrong,
 * including a death cap called "Parasol" at 62%; at 80% one in eight still
 * was. So the bar is high, and even above it the answer is only "Possible".
 */
export const MUSHROOM_MIN_CONFIDENCE = 0.8;

/** Its model card: a 87.5% center crop (short side 183, crop 160). */
export const FUNGI_INPUT: InputSpec = { sourceSize: 448, loadSize: 183, inputSize: 160 };

/** One line of labels.txt, "Latin name (Common name)", split in two. */
export function splitFungusLabel(label: string): { scientific: string; common: string } {
  const match = /^(.*?)\s*\((.*)\)\s*$/.exec(label.trim());
  if (!match) return { scientific: label.trim(), common: '' };
  return { scientific: match[1] ?? '', common: match[2] ?? '' };
}

export function parseFungiLabels(text: string): string[] {
  const labels = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (labels.length !== FUNGI_CLASSES) {
    throw new Error(`labels.txt has ${labels.length} lines but the model has ${FUNGI_CLASSES}.`);
  }
  return labels.map((line) => line.trim());
}

export function createFungiModel(bytes: Uint8Array, labelsText: string): Promise<PlantModel> {
  return createLiteRtModel(bytes, {
    inputSpec: FUNGI_INPUT,
    labels: parseFungiLabels(labelsText),
    inputType: 'uint8',
    outputScale: 1 / 256,
    name: 'mushroom',
  });
}
