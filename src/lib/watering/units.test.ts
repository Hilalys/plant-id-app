import { formatAmount, toCelsius, toCentimeters, toFahrenheit, toInches } from './units';

describe('units', () => {
  it('converts there and back', () => {
    expect(toFahrenheit(20)).toBe(68);
    expect(toCelsius(68)).toBe(20);
    expect(toInches(25.4)).toBeCloseTo(10);
    expect(toCentimeters(10)).toBeCloseTo(25.4);
  });

  it('writes the amount in milliliters or fluid ounces', () => {
    expect(formatAmount(1540)).toBe('1540mL');
    expect(formatAmount(1540, false)).toBe('52 fl oz');
    expect(formatAmount(160, false)).toBe('5.4 fl oz');
  });
});
