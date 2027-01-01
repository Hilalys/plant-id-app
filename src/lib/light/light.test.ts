import { averageBrightness, lightLevelFor } from './light';

function pixels(r: number, g: number, b: number, count = 4) {
  return new Uint8ClampedArray(Array.from({ length: count }, () => [r, g, b, 255]).flat());
}

describe('light meter', () => {
  it('averages brightness the way the eye weighs colors', () => {
    expect(averageBrightness(pixels(0, 0, 0))).toBe(0);
    expect(averageBrightness(pixels(255, 255, 255))).toBeCloseTo(255);
    // Green looks brighter than blue at the same value.
    expect(averageBrightness(pixels(0, 200, 0))).toBeGreaterThan(
      averageBrightness(pixels(0, 0, 200)),
    );
    expect(averageBrightness(new Uint8ClampedArray())).toBe(0);
  });

  it('maps readings to the four care levels, dim to bright', () => {
    expect(lightLevelFor(10)).toBe('low');
    expect(lightLevelFor(70)).toBe('medium');
    expect(lightLevelFor(140)).toBe('bright-indirect');
    expect(lightLevelFor(220)).toBe('direct');
  });
});
