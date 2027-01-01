import { createLiteRtModel } from './litertModel';
import type { InputSpec, PlantModel } from './types';

/** Where the Iris files live, relative to the app's public folder. */
export const IRIS_PATH = 'model/iris/';
export const IRIS_FILES = {
  model: 'plants.tflite',
  labels: 'labels.txt',
  info: 'model.json',
} as const;

export interface IrisInfo {
  readonly inputSpec: InputSpec;
  /** Scientific name for each output, in output order. */
  readonly labels: readonly string[];
}

function positiveInteger(value: unknown, name: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw new Error(`model.json: "${name}" must be a positive whole number.`);
  }
  return value;
}

/**
 * Reads the sizes from `model.json` and turns `labels.txt` (one slug per
 * line, e.g. "monstera-deliciosa") into scientific names via the card's
 * `species` table ("Monstera deliciosa").
 */
export function parseIrisInfo(info: unknown, labelsText: string): IrisInfo {
  if (typeof info !== 'object' || info === null) throw new Error('model.json is not an object.');
  const record = info as Record<string, unknown>;
  const species =
    typeof record.species === 'object' && record.species !== null
      ? (record.species as Record<string, unknown>)
      : {};

  const slugs = labelsText.split(/\r?\n/).filter((line) => line.trim() !== '');
  const classes = positiveInteger(record.classes, 'classes');
  if (slugs.length !== classes) {
    throw new Error(`labels.txt has ${slugs.length} lines but the model has ${classes} classes.`);
  }

  return {
    inputSpec: {
      sourceSize: positiveInteger(record.source_size, 'source_size'),
      loadSize: positiveInteger(record.load_size, 'load_size'),
      inputSize: positiveInteger(record.input_size, 'input_size'),
    },
    labels: slugs.map((slug) => {
      const name = species[slug.trim()];
      return typeof name === 'string' ? name : slug.trim();
    }),
  };
}

/**
 * Compiles the Iris `.tflite` bytes for the CPU (WebAssembly). LiteRT.js must
 * already be loaded with `loadLiteRt`. Runs in the Web Worker.
 */
export function createIrisModel(modelBytes: Uint8Array, info: IrisInfo): Promise<PlantModel> {
  return createLiteRtModel(modelBytes, { ...info, inputType: 'float32', name: 'plant' });
}
