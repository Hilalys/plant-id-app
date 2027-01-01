import { plantPhotos } from './photos';
import { plants } from './plants';
import { profiles } from './profiles';
import type { Plant, PlantPhoto, PlantProfile } from './types';

export { plants };
export { careGroups } from './careGroups';
export { pests, propagation } from './propagationAndPests';
export * from './labels';
export type * from './types';

const byId = new Map<string, Plant>(plants.map((plant) => [plant.id, plant]));

const byModelName = new Map<string, Plant>(
  plants.flatMap((plant) => plant.modelNames.map((name) => [name.toLowerCase(), plant] as const)),
);

/** The entry for an address like `/plants/monstera-deliciosa`, if there is one. */
export function getPlant(id: string): Plant | undefined {
  return byId.get(id);
}

/**
 * The entry for a name the model returned ("Monstera deliciosa"). Undefined
 * when we have no care data for it yet; the screen then says so.
 */
export function plantForModelName(name: string): Plant | undefined {
  return byModelName.get(name.trim().toLowerCase());
}

/** The plant's quick facts. Every plant has them (plants.test.ts). */
export function plantProfile(plant: Plant): PlantProfile {
  const profile = profiles[plant.id];
  if (!profile) throw new Error(`No profile for ${plant.id}`);
  return profile;
}

export interface PlantPhotoInfo extends PlantPhoto {
  /** Relative to the app's base, e.g. "plants/monstera-deliciosa.jpg". */
  readonly src: string;
  /** "Photo: Jane Doe, CC BY 4.0". */
  readonly credit: string;
  readonly sourceUrl: string;
}

/** The plant's photo and its credit, if it has one. */
export function plantPhoto(plant: Plant): PlantPhotoInfo | undefined {
  const photo = plantPhotos[plant.id];
  if (!photo) return undefined;
  return {
    ...photo,
    src: `${import.meta.env.BASE_URL}plants/${plant.id}.jpg`,
    credit: `Photo: ${photo.author}, ${photo.license}`,
    sourceUrl: `https://www.inaturalist.org/observations/${photo.observation}`,
  };
}
