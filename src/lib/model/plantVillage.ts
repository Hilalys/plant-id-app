import { createLiteRtModel } from './litertModel';
import type { InputSpec, PlantModel } from './types';

/**
 * The leaf disease model: neghani/plantvillage-mobilenetv2 (Apache 2.0),
 * converted to TFLite with its own normalisation and a softmax inside. 38 classes over 14 crops.
 */
export const DISEASE_PATH = 'model/plantvillage/';
export const DISEASE_FILES = { model: 'plantvillage.tflite', labels: 'labels.txt' } as const;
export const DISEASE_CLASSES = 38;

/** Its preprocessor: shortest edge to 256, center crop 224. */
export const DISEASE_INPUT: InputSpec = { sourceSize: 448, loadSize: 256, inputSize: 224 };

/** One PlantVillage label, e.g. "Tomato___Early_blight", split into crop and condition. */
export interface LeafCondition {
  /** The label as the model gives it. */
  readonly label: string;
  /** "Tomato", "Pepper, bell", "Corn (maize)". */
  readonly crop: string;
  /** "Early blight", or "Healthy". */
  readonly condition: string;
  readonly healthy: boolean;
}

export function parseLeafLabel(label: string): LeafCondition {
  const [cropPart = label, conditionPart = ''] = label.split('___');
  const crop = cropPart.replace(/_/g, ' ').replace(/\s+,/g, ',').trim();
  const raw = conditionPart.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  const healthy = raw.toLowerCase() === 'healthy';
  const condition = healthy ? 'Healthy' : raw.charAt(0).toUpperCase() + raw.slice(1);
  return { label, crop, condition, healthy };
}

export function parseDiseaseLabels(text: string): string[] {
  const labels = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (labels.length !== DISEASE_CLASSES) {
    throw new Error(`labels.txt has ${labels.length} lines but the model has ${DISEASE_CLASSES}.`);
  }
  return labels.map((line) => line.trim());
}

export function createDiseaseModel(bytes: Uint8Array, labelsText: string): Promise<PlantModel> {
  return createLiteRtModel(bytes, {
    inputSpec: DISEASE_INPUT,
    labels: parseDiseaseLabels(labelsText),
    inputType: 'float32',
    name: 'leaf disease',
  });
}
