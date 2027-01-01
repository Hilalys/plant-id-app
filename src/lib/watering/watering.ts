/**
 * Water calculator (questions from Hilal's frames): a rough
 * guide, not a schedule. It turns a few plain answers into "about how much"
 * and "about how often".
 */
import type { WaterLevel } from '@/data/plants';

export type Place = 'indoor' | 'outdoor';

export interface WateringAnswers {
  /** From the plant's care data. */
  readonly need: WaterLevel;
  readonly place: Place;
  /** Percent. Null when the person doesn't know: a typical home is assumed. */
  readonly humidity: number | null;
  /** Degrees Celsius, or null. */
  readonly temperature: number | null;
  /** The pot's width across the top in centimeters, or null. */
  readonly pot: number | null;
}

export interface WateringPlan {
  /** Milliliters per watering, rounded to 10. */
  readonly ml: number;
  /** Days between waterings, a whole number from 2 to 28. */
  readonly days: number;
}

/** What "I don't know" stands for: an average room and a medium pot. */
export const TYPICAL = { humidity: 50, temperature: 20, pot: 16 } as const;

/** Soil in a pot as wide as it is deep, narrower at the bottom and not filled to the rim. */
const SOIL_SHARE_OF_CUBE = 0.45;

/** Share of the soil volume to pour in: enough to soak the roots, a little runs out. */
const SHARE: Record<WaterLevel, number> = { low: 0.15, moderate: 0.2, high: 0.25 };

/** Typical days between waterings in an average room. */
const BASE_DAYS: Record<WaterLevel, number> = { low: 14, moderate: 7, high: 4 };

/** Wind and sun dry a pot faster outdoors. */
const PLACE_FACTOR: Record<Place, number> = { indoor: 1, outdoor: 0.75 };

type Point = readonly [input: number, factor: number];

/** Heat dries the soil; in the cold a plant drinks little. */
const TEMPERATURE_FACTOR: readonly Point[] = [
  [10, 1.6],
  [20, 1],
  [35, 0.6],
];

/** Damp air slows drying. */
const HUMIDITY_FACTOR: readonly Point[] = [
  [20, 0.85],
  [50, 1],
  [80, 1.2],
];

/** Bigger pots hold water longer. */
const POT_FACTOR: readonly Point[] = [
  [8, 0.8],
  [16, 1],
  [40, 1.4],
];

/** The factor for `input` on a line through the points, level beyond both ends. */
function factorAt(points: readonly Point[], input: number): number {
  let previous: Point | undefined;
  for (const point of points) {
    if (input <= point[0]) {
      if (!previous) return point[1];
      const part = (input - previous[0]) / (point[0] - previous[0]);
      return previous[1] + part * (point[1] - previous[1]);
    }
    previous = point;
  }
  return previous ? previous[1] : 1;
}

export function wateringPlan({
  need,
  place,
  humidity,
  temperature,
  pot,
}: WateringAnswers): WateringPlan {
  const width = pot ?? TYPICAL.pot;
  // A cubic centimeter of soil volume is a milliliter.
  const ml = Math.max(10, Math.round((width ** 3 * SOIL_SHARE_OF_CUBE * SHARE[need]) / 10) * 10);
  const days =
    BASE_DAYS[need] *
    PLACE_FACTOR[place] *
    factorAt(TEMPERATURE_FACTOR, temperature ?? TYPICAL.temperature) *
    factorAt(HUMIDITY_FACTOR, humidity ?? TYPICAL.humidity) *
    factorAt(POT_FACTOR, width);
  return { ml, days: Math.min(28, Math.max(2, Math.round(days))) };
}
