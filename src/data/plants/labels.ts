import type {
  Difficulty,
  HumidityLevel,
  LightLevel,
  Plant,
  Temperature,
  ToxicityLevel,
  WaterLevel,
} from './types';

/*
 * Short labels for the Plant Page chips (`421:44520`): "Easy to care",
 * "Bright indirect light", "Low water". Pet wording: never "safe",
 * and a toxic plant always says so.
 */

export const difficultyLabel: Record<Difficulty, string> = {
  easy: 'Easy to care',
  moderate: 'Some care needed',
  demanding: 'Needs attention',
};

export const lightLabel: Record<LightLevel, string> = {
  low: 'Low light',
  medium: 'Medium light',
  'bright-indirect': 'Bright indirect light',
  direct: 'Direct sun',
};

export const waterLabel: Record<WaterLevel, string> = {
  low: 'Low water',
  moderate: 'Moderate water',
  high: 'Frequent water',
};

export const humidityLabel: Record<HumidityLevel, string> = {
  average: 'Room humidity',
  high: 'High humidity',
};

export const petToxicityLabel: Record<ToxicityLevel, string> = {
  'none-known': 'No known toxicity to pets',
  mild: 'Mildly toxic to pets',
  toxic: 'Toxic to pets',
  severe: 'Highly toxic to pets',
};

export const peopleToxicityLabel: Record<ToxicityLevel, string> = {
  'none-known': 'No known toxicity to people',
  mild: 'Mildly toxic to people',
  toxic: 'Toxic to people',
  severe: 'Highly toxic to people',
};

/** "18–27 °C", or "Hardy to −15 °C" for a plant that winters outdoors. */
export function temperatureLabel(temperature: Temperature): string {
  if ('hardyTo' in temperature) return `Hardy to ${degrees(temperature.hardyTo)} °C`;
  const [min, max] = temperature;
  return `${degrees(min)}–${degrees(max)} °C`;
}

const degrees = (value: number) => String(value).replace('-', '−');

/** The first part of the plant's own watering note: "Let the soil dry out completely". */
export function waterInShort(plant: Plant): string {
  return plant.water.text.split(/[.;]/)[0]?.trim() ?? '';
}

/** Whether a toxicity level gets the warning chip (red text, outline and icon). */
export function isWarning(level: ToxicityLevel): boolean {
  return level !== 'none-known';
}
