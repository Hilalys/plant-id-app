import { plantForModelName } from '@/data/plants';
import type { Plant } from '@/data/plants';

export type NamedMatch = {
  /** What to call it: the common name when we know the plant, else the model's scientific name. */
  name: string;
  /** Shown under the name when the name is a common one. */
  scientificName: string | undefined;
  /** Our care entry, when there is one. */
  plant: Plant | undefined;
};

/** Turns a model label ("Epipremnum aureum") into what the screens show ("Golden pothos"). */
export function nameMatch(label: string): NamedMatch {
  const plant = plantForModelName(label);
  return plant
    ? { name: plant.commonName, scientificName: plant.scientificName, plant }
    : { name: label, scientificName: undefined, plant: undefined };
}

/** "Golden pothos (Epipremnum aureum)", or the scientific name alone. */
export function fullName(label: string): string {
  const { name, scientificName } = nameMatch(label);
  return scientificName ? `${name} (${scientificName})` : name;
}
