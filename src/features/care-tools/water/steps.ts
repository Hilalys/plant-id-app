import type { Choice } from '@/design-system/components/ChoiceList';
import type { Place } from '@/lib/watering';

/** The calculator's questions, in the order of Hilal's frames; `result` is the conclusion. */
export const STEPS = ['plant', 'place', 'humidity', 'temperature', 'pot', 'result'] as const;
export type Step = (typeof STEPS)[number];

/** Null is "I don't know". The sliders start on a common value, as they always show one. */
export type Answers = {
  plant?: string;
  place?: Place;
  humidity: number | null;
  temperature: number | null;
  pot: number | null;
};

export const TITLES: Record<Step, string> = {
  plant: 'Select Plant',
  place: 'Choose where your plant is located',
  humidity: 'Indicate humidity level around the plant',
  temperature: 'Indicate temperature around the plant',
  pot: 'Indicate the pot’s diameter',
  result: 'Your watering guide',
};

export const PLACE_CHOICES: readonly Choice<Place>[] = [
  { value: 'indoor', label: 'Indoor', icon: 'indoor' },
  { value: 'outdoor', label: 'Outdoor', icon: 'outdoor' },
];

export const START: Answers = { humidity: 50, temperature: 20, pot: 12 };
