import { plants } from '@/data/plants';
import type { Plant } from '@/data/plants';

/** Lowercase, without accents or curly quotes, so "Florist's" finds "Florist’s". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[’‘]/g, "'")
    .toLowerCase();
}

const index = plants.map((plant) => ({
  plant,
  common: normalize(plant.commonName),
  all: normalize(
    [plant.commonName, ...plant.otherNames, plant.scientificName, plant.family].join(' '),
  ),
}));

/**
 * Plants whose names contain every word typed, in any order: common name,
 * other names, scientific name or family. Plants whose common name starts
 * with the search come first, then the rest A to Z.
 */
export function searchPlants(query: string): Plant[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const start = words.join(' ');
  return index
    .filter((entry) => words.every((word) => entry.all.includes(word)))
    .sort(
      (a, b) =>
        Number(b.common.startsWith(start)) - Number(a.common.startsWith(start)) ||
        a.plant.commonName.localeCompare(b.plant.commonName),
    )
    .map((entry) => entry.plant);
}
