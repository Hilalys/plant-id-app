import { splitFungusLabel } from '@/lib/model/fungi';
import { mushroomPhotos } from './photos';
import { mushrooms } from './mushrooms';
import type { Mushroom, MushroomDanger, MushroomPhoto, SymptomOnset } from './types';

export { mushrooms };
export type * from './types';

const byId = new Map<string, Mushroom>(mushrooms.map((mushroom) => [mushroom.id, mushroom]));
const byLabel = new Map<string, Mushroom>(
  mushrooms.flatMap((mushroom) => (mushroom.modelLabel ? [[mushroom.modelLabel, mushroom]] : [])),
);

export function getMushroom(id: string): Mushroom | undefined {
  return byId.get(id);
}

/** Our entry for a fungi model label, when we have one. */
export function mushroomForLabel(label: string): Mushroom | undefined {
  return byLabel.get(label);
}

/** The look-alikes we have entries for, dangerous ones first. */
export function lookAlikesOf(mushroom: Mushroom): Mushroom[] {
  const order: Record<MushroomDanger, number> = { deadly: 0, poisonous: 1, 'not-listed': 2 };
  return mushroom.lookAlikes
    .map((id) => byId.get(id))
    .filter((entry): entry is Mushroom => entry !== undefined)
    .sort((a, b) => order[a.danger] - order[b.danger]);
}

/**
 * Named on results for mushrooms we have no notes on (every result
 * names toxic look-alikes): the two that cause most deaths and look like
 * many ordinary mushrooms.
 */
export const COMMON_DEADLY_IDS = ['amanita-phalloides', 'galerina-marginata'] as const;

export function commonDeadlyMushrooms(): Mushroom[] {
  return COMMON_DEADLY_IDS.map((id) => byId.get(id)).filter(
    (entry): entry is Mushroom => entry !== undefined,
  );
}

/** The badge for a dangerous mushroom; none for the rest (never "safe"). */
export const dangerLabel: Record<MushroomDanger, string | undefined> = {
  deadly: 'Deadly poisonous',
  poisonous: 'Poisonous',
  'not-listed': undefined,
};

/** Chip text for how soon signs start. */
export const onsetLabel: Record<SymptomOnset, string> = {
  fast: 'Fast symptoms',
  slow: 'Slow symptoms',
};

/** The Toxicity tab's line on timing. */
export const onsetText: Record<SymptomOnset, string> = {
  fast: 'Signs usually start within a few hours.',
  slow: 'Signs can take 6 to 24 hours to start, and by then the harm is already done. Feeling fine is no comfort.',
};

/** Every chip under the name, danger first (Mushroom Page and result, from the Figma frames). */
export function mushroomChips(mushroom: Mushroom): string[] {
  return [
    mushroom.season,
    mushroom.toxin,
    mushroom.place,
    mushroom.onset && onsetLabel[mushroom.onset],
  ].filter((chip): chip is string => Boolean(chip));
}

export type MushroomName = {
  /** The common name, capitalized. */
  name: string;
  scientificName: string;
  mushroom: Mushroom | undefined;
};

/** What the screens call a fungi label: ours when we have it, the model's otherwise. */
export function mushroomName(label: string): MushroomName {
  const mushroom = mushroomForLabel(label);
  if (mushroom) {
    return { name: mushroom.commonName, scientificName: mushroom.scientificName, mushroom };
  }
  const { scientific, common } = splitFungusLabel(label);
  const name = common ? common.charAt(0).toUpperCase() + common.slice(1) : scientific;
  return { name, scientificName: scientific, mushroom: undefined };
}

export type MushroomPhotoInfo = MushroomPhoto & {
  readonly src: string;
  readonly credit: string;
  readonly sourceUrl: string;
};

export function mushroomPhoto(mushroom: Mushroom): MushroomPhotoInfo | undefined {
  const photo = mushroomPhotos[mushroom.id];
  if (!photo) return undefined;
  return {
    ...photo,
    src: `${import.meta.env.BASE_URL}mushrooms/${mushroom.id}.jpg`,
    credit: `Photo: ${photo.author}, ${photo.license}`,
    sourceUrl: `https://www.inaturalist.org/observations/${photo.observation}`,
  };
}
