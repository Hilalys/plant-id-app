/** Units the Water calculator can show. Answers are always kept in metric. */

const ML_PER_FLUID_OUNCE = 29.5735;
const CM_PER_INCH = 2.54;

export const toFahrenheit = (celsius: number) => (celsius * 9) / 5 + 32;
export const toCelsius = (fahrenheit: number) => ((fahrenheit - 32) * 5) / 9;
export const toInches = (cm: number) => cm / CM_PER_INCH;
export const toCentimeters = (inches: number) => inches * CM_PER_INCH;

/** "1540mL" as in Hilal's frame, or "52 fl oz" (one decimal below 10). */
export function formatAmount(ml: number, milliliters = true): string {
  if (milliliters) return `${ml}mL`;
  const ounces = ml / ML_PER_FLUID_OUNCE;
  return `${ounces < 10 ? Math.round(ounces * 10) / 10 : Math.round(ounces)} fl oz`;
}
