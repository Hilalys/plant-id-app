/**
 * One mushroom the app has notes on. Written in our own words.
 * There is deliberately no field for eating: the app never says whether a
 * mushroom can be eaten, only which ones are known to be dangerous.
 */

/**
 * `deadly`: can kill, even in a small amount. `poisonous`: known to make
 * people seriously ill. `not-listed`: not on the poison lists we checked,
 * which is never a sign that a mushroom is safe.
 */
export type MushroomDanger = 'deadly' | 'poisonous' | 'not-listed';

/** Fast: signs within a few hours. Slow: 6 hours or more, when harm is already done. */
export type SymptomOnset = 'fast' | 'slow';

export interface Mushroom {
  /** Slug of the scientific name, e.g. "amanita-phalloides". Used in the address. */
  readonly id: string;
  readonly commonName: string;
  readonly scientificName: string;
  /**
   * The line in the fungi model's labels.txt that opens this entry. Missing
   * for a mushroom the model doesn't know, kept as a look-alike (Ivory funnel).
   */
  readonly modelLabel?: string;
  readonly danger: MushroomDanger;
  /** For deadly and poisonous mushrooms: what it can do. Empty otherwise. */
  readonly dangerText: string;
  /** What it looks like, in two or three sentences. */
  readonly summary: string;
  /** Where and when it grows. */
  readonly habitat: string;
  /** Chip: when it fruits, e.g. "Summer – autumn". */
  readonly season: string;
  /** Chip: where it grows in two or three words, e.g. "Grassy areas". */
  readonly place: string;
  /** Chip, for dangerous mushrooms: the toxin that does the harm, e.g. "Muscarine". */
  readonly toxin?: string;
  /** Chip, for dangerous mushrooms: how soon signs usually start. */
  readonly onset?: SymptomOnset;
  /**
   * Ids of mushrooms it's known to be mixed up with. Every mushroom that
   * isn't itself dangerous lists at least one dangerous look-alike.
   */
  readonly lookAlikes: readonly string[];
}

/** Credit for a mushroom's photo (CC BY needs the author and license next to it). */
export interface MushroomPhoto {
  readonly author: string;
  readonly license: 'CC BY 4.0' | 'CC0';
  /** iNaturalist observation id, for the source link. */
  readonly observation: number;
}
