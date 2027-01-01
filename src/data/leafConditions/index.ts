import { leafConditions } from './conditions';
import type { ConditionCause, LeafCondition, Severity } from './types';

export { leafConditions };
export type * from './types';

const byLabel = new Map<string, LeafCondition>(leafConditions.map((c) => [c.label, c]));

/** A page address for a condition: "Tomato___Early_blight" → "tomato-early-blight". */
export function conditionId(condition: Pick<LeafCondition, 'label'>): string {
  return condition.label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const byId = new Map<string, LeafCondition>(leafConditions.map((c) => [conditionId(c), c]));

/** The condition at /diagnoses/:id. */
export function getCondition(id: string): LeafCondition | undefined {
  return byId.get(id);
}

/** "Early blight on tomato", but "Apple scab", not "Apple scab on apple". */
export function conditionTitle(condition: Pick<LeafCondition, 'name' | 'crop'>): string {
  const cropWord = condition.crop.toLowerCase();
  return condition.name.toLowerCase().includes(cropWord)
    ? condition.name
    : `${condition.name} on ${cropWord}`;
}

/** Our notes for a Diagnose model label; undefined for the "healthy" labels. */
export function conditionForLabel(label: string): LeafCondition | undefined {
  return byLabel.get(label);
}

const causes: Record<ConditionCause, string> = {
  fungus: 'Caused by a fungus',
  'water-mould': 'Caused by a water mold',
  bacteria: 'Caused by bacteria',
  virus: 'Caused by a virus',
  pest: 'Caused by tiny pests',
};

export function causeWords(cause: ConditionCause): string {
  return causes[cause];
}

/**
 * The 14 crops the Diagnose model learned from (PlantVillage), in everyday
 * words. Anything else, houseplants included, is outside what it knows.
 */
export const DIAGNOSE_CROPS = [
  'apple',
  'bell pepper',
  'blueberry',
  'cherry',
  'corn',
  'grape',
  'orange',
  'peach',
  'potato',
  'raspberry',
  'soybean',
  'squash',
  'strawberry',
  'tomato',
] as const;

/** A crop the Diagnose model knows, by the crop part of its labels ("Pepper,_bell"). */
export interface DiagnoseCrop {
  readonly name: string;
  readonly scientificName: string;
}

const crops: Record<string, DiagnoseCrop> = {
  Apple: { name: 'Apple', scientificName: 'Malus domestica' },
  Blueberry: { name: 'Blueberry', scientificName: 'Vaccinium corymbosum' },
  'Cherry_(including_sour)': { name: 'Cherry', scientificName: 'Prunus avium' },
  'Corn_(maize)': { name: 'Corn', scientificName: 'Zea mays' },
  Grape: { name: 'Grape', scientificName: 'Vitis vinifera' },
  Orange: { name: 'Orange', scientificName: 'Citrus × sinensis' },
  Peach: { name: 'Peach', scientificName: 'Prunus persica' },
  'Pepper,_bell': { name: 'Bell pepper', scientificName: 'Capsicum annuum' },
  Potato: { name: 'Potato', scientificName: 'Solanum tuberosum' },
  Raspberry: { name: 'Raspberry', scientificName: 'Rubus idaeus' },
  Soybean: { name: 'Soybean', scientificName: 'Glycine max' },
  Squash: { name: 'Squash', scientificName: 'Cucurbita pepo' },
  Strawberry: { name: 'Strawberry', scientificName: 'Fragaria × ananassa' },
  Tomato: { name: 'Tomato', scientificName: 'Solanum lycopersicum' },
};

/** The crop part of a model label: "Tomato___Early_blight" → "Tomato". */
export function cropKey(label: string): string {
  return label.split('___')[0] ?? label;
}

export function cropForLabel(label: string): DiagnoseCrop | undefined {
  return crops[cropKey(label)];
}

const severities: Record<Severity, string> = {
  mild: 'Mild',
  moderate: 'Moderate',
  severe: 'Severe',
};

export function severityWords(severity: Severity): string {
  return severities[severity];
}
