import { getMushroom, mushroomPhoto } from '@/data/mushrooms';
import { getPlant, plantPhoto } from '@/data/plants';
import type { GardenEntry, GardenKind } from '@/lib/storage';

/** What a Garden row shows for one entry: a plant, a mushroom or a scanned plant. */
export type GardenItem = {
  readonly entry: GardenEntry;
  readonly kind: GardenKind;
  readonly commonName: string;
  readonly scientificName: string;
  readonly href: string;
  readonly photoSrc: string | undefined;
};

/** Router state for links from the Garden, so a plant's page doesn't offer the way back twice. */
export const FROM_GARDEN = { from: 'garden' } as const;

export function cameFromGarden(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'from' in state && state.from === 'garden';
}

/** The page of a scanned plant we have no notes on. */
export const scannedPlantPath = (name: string) => `/garden/scans/${encodeURIComponent(name)}`;

/** Undefined when the entry points at data the app no longer has. */
export function gardenItem(entry: GardenEntry): GardenItem | undefined {
  if (entry.kind === 'mushroom') {
    const mushroom = getMushroom(entry.plantId);
    return (
      mushroom && {
        entry,
        kind: 'mushroom',
        commonName: mushroom.commonName,
        scientificName: mushroom.scientificName,
        href: `/mushrooms/${mushroom.id}`,
        photoSrc: mushroomPhoto(mushroom)?.src,
      }
    );
  }
  if (entry.kind === 'scan') {
    return {
      entry,
      kind: 'scan',
      commonName: entry.plantId,
      scientificName: 'From your scan',
      href: scannedPlantPath(entry.plantId),
      photoSrc: undefined,
    };
  }
  const plant = getPlant(entry.plantId);
  return (
    plant && {
      entry,
      kind: 'plant',
      commonName: plant.commonName,
      scientificName: plant.scientificName,
      href: `/plants/${plant.id}`,
      photoSrc: plantPhoto(plant)?.src,
    }
  );
}

/** "3 plants, newest first", "2 plants and 1 mushroom, newest first". */
export function gardenCount(items: readonly GardenItem[]): string {
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const mushrooms = items.filter((item) => item.kind === 'mushroom').length;
  const plants = items.length - mushrooms;
  const parts = [
    plants > 0 && count(plants, 'plant', 'plants'),
    mushrooms > 0 && count(mushrooms, 'mushroom', 'mushrooms'),
  ].filter(Boolean);
  return `${parts.join(' and ')}, newest first`;
}
