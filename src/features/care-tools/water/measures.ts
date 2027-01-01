import { toCelsius, toCentimeters, toFahrenheit, toInches } from '@/lib/watering';

/** One way to show a slider's answer. `from` and `to` convert it from and to the kept unit. */
export type Unit = {
  readonly min: number;
  readonly max: number;
  readonly from: (kept: number) => number;
  readonly to: (shown: number) => number;
  readonly display: (value: number) => string;
  readonly words: (value: number) => string;
};

const same = (value: number) => value;

export const PERCENT: Unit = {
  min: 0,
  max: 100,
  from: same,
  to: same,
  display: (value) => `${value}%`,
  words: (value) => `${value} percent`,
};

export const CELSIUS: Unit = {
  min: 0,
  max: 40,
  from: same,
  to: same,
  display: (value) => `${value}°`,
  words: (value) => `${value} degrees Celsius`,
};

export const FAHRENHEIT: Unit = {
  min: 32,
  max: 104,
  from: toFahrenheit,
  to: toCelsius,
  display: (value) => `${value}°`,
  words: (value) => `${value} degrees Fahrenheit`,
};

export const CENTIMETERS: Unit = {
  min: 5,
  max: 60,
  from: same,
  to: same,
  display: (value) => `${value}cm`,
  words: (value) => `${value} centimeters`,
};

export const INCHES: Unit = {
  min: 2,
  max: 24,
  from: toInches,
  to: toCentimeters,
  display: (value) => `${value}in`,
  words: (value) => `${value} inches`,
};
