/**
 * The shape of one plant's care entry. Written in our own words. The Plant Page shows the levels as chips and
 * the `text` fields in the Care and Details tabs.
 */

/** How much looking after the plant needs. */
export type Difficulty = 'easy' | 'moderate' | 'demanding';

/** The brightest light the plant is happy with indoors, roughly. */
export type LightLevel = 'low' | 'medium' | 'bright-indirect' | 'direct';

/** How often it wants water, compared with other houseplants. */
export type WaterLevel = 'low' | 'moderate' | 'high';

/** How much moisture it wants in the air. */
export type HumidityLevel = 'average' | 'high';

/**
 * What published toxicity lists say. `none-known` is not a promise of safety:
 * it means the lists we checked don't name the plant.
 */
export type ToxicityLevel = 'none-known' | 'mild' | 'toxic' | 'severe';

/** A level plus a short sentence that explains it. */
export interface Rated<Level extends string> {
  readonly level: Level;
  readonly text: string;
}

export interface Plant {
  /** The Iris label slug of the main species, e.g. "monstera-deliciosa". Used in the address. */
  readonly id: string;
  /** The name people know it by. */
  readonly commonName: string;
  /** Other common names, for search. */
  readonly otherNames: readonly string[];
  /** The accepted scientific name, exactly as the model says it. */
  readonly scientificName: string;
  /**
   * Every model name that should open this entry: always the scientific name,
   * plus older names the model also knows (e.g. Schefflera / Heptapleurum).
   */
  readonly modelNames: readonly string[];
  readonly family: string;
  /** Where it grows wild, in a few words. */
  readonly nativeTo: string;
  /** Overview tab: two or three sentences. */
  readonly summary: string;
  readonly difficulty: Rated<Difficulty>;
  readonly light: Rated<LightLevel>;
  readonly water: Rated<WaterLevel>;
  readonly humidity: Rated<HumidityLevel>;
  readonly toxicity: {
    readonly pets: Rated<ToxicityLevel>;
    readonly people: Rated<ToxicityLevel>;
  };
}

/** Credit for a plant's photo (CC BY needs the author and license next to it). */
export interface PlantPhoto {
  readonly author: string;
  readonly license: 'CC BY 4.0' | 'CC0';
  /** iNaturalist observation id, for the source link. */
  readonly observation: number;
}

/** A short label for a glance, and a sentence or two that explains it. */
export interface Tip {
  readonly label: string;
  readonly text: string;
}

export type CareGroupId =
  | 'aroid'
  | 'foliage'
  | 'woody-indoor'
  | 'palm'
  | 'indoor-fern'
  | 'garden-fern'
  | 'succulent'
  | 'desert-cactus'
  | 'forest-cactus'
  | 'waxy-vine'
  | 'indoor-flower'
  | 'soft-herb'
  | 'dry-herb'
  | 'fruiting-crop'
  | 'cool-crop'
  | 'soft-fruit'
  | 'groundcover'
  | 'dry-groundcover'
  | 'shrub'
  | 'acid-shrub'
  | 'tree'
  | 'pot-tree';

/** A comfortable range in °C, or the coldest winter an outdoor plant copes with. */
export type Temperature = readonly [min: number, max: number] | { readonly hardyTo: number };

/** Care that plants of one kind share. */
export interface CareGroup {
  /** For indoor plants and crops; garden plants bring their own hardiness. */
  readonly temperature?: Temperature;
  readonly warmth: string;
  readonly soil: Tip;
  readonly feeding: Tip;
  readonly repotting: Tip;
  readonly upkeep: string;
  readonly problems: string;
}

export type PropagationId =
  | 'stem'
  | 'woody-stem'
  | 'leaf'
  | 'division'
  | 'offsets'
  | 'seed'
  | 'layering'
  | 'air-layering'
  | 'spores'
  | 'runners'
  | 'plantlets'
  | 'rhizome'
  | 'tubers'
  | 'sets'
  | 'grafting'
  | 'suckers';

export type PestId =
  | 'spider-mites'
  | 'mealybugs'
  | 'scale'
  | 'aphids'
  | 'thrips'
  | 'fungus-gnats'
  | 'whitefly'
  | 'slugs'
  | 'vine-weevil'
  | 'caterpillars'
  | 'flea-beetles'
  | 'root-flies'
  | 'leaf-miners'
  | 'beetles';

/** What the Plant Page adds to a plant's own care notes. */
export interface PlantProfile {
  readonly group: CareGroupId;
  /** "Climbing vine", "Evergreen shrub". */
  readonly type: string;
  /** Usual size when grown: "2–3 m indoors". */
  readonly size: string;
  /** What the flowers are like and when, or that they are rare. */
  readonly flowers: string;
  readonly propagation: readonly PropagationId[];
  readonly pests: readonly PestId[];
  /** One surprising thing, in a sentence. */
  readonly fact: string;
  readonly temperature: Temperature;
}
