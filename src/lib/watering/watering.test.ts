import { TYPICAL, wateringPlan } from './watering';

const room = { place: 'indoor', humidity: 50, temperature: 20, pot: 16 } as const;

describe('wateringPlan', () => {
  it('gives a moderate plant in a medium pot in an average room water once a week', () => {
    expect(wateringPlan({ ...room, need: 'moderate' })).toEqual({ ml: 370, days: 7 });
  });

  it('waters thirsty plants more and more often, dry-loving ones less', () => {
    const high = wateringPlan({ ...room, need: 'high' });
    const low = wateringPlan({ ...room, need: 'low' });
    expect(high.ml).toBeGreaterThan(low.ml);
    expect(high.days).toBeLessThan(low.days);
  });

  it('waters more often in heat, dry air and outdoors, less in cold and damp air', () => {
    const days = (change: Partial<Parameters<typeof wateringPlan>[0]>) =>
      wateringPlan({ ...room, need: 'low', ...change }).days;
    const usual = days({});
    expect(days({ temperature: 32 })).toBeLessThan(usual);
    expect(days({ temperature: 12 })).toBeGreaterThan(usual);
    expect(days({ humidity: 20 })).toBeLessThan(usual);
    expect(days({ humidity: 90 })).toBeGreaterThan(usual);
    expect(days({ place: 'outdoor' })).toBeLessThan(usual);
  });

  it('gives a bigger pot more water, less often', () => {
    const small = wateringPlan({ ...room, need: 'low', pot: 12 });
    const big = wateringPlan({ ...room, need: 'low', pot: 30 });
    expect(big.ml).toBeGreaterThan(small.ml);
    expect(big.days).toBeGreaterThan(small.days);
  });

  it('uses typical values for what the person doesn’t know', () => {
    expect(
      wateringPlan({
        need: 'high',
        place: 'indoor',
        humidity: null,
        temperature: null,
        pot: null,
      }),
    ).toEqual(wateringPlan({ need: 'high', place: 'indoor', ...TYPICAL }));
  });

  it('stays within sensible limits at both ends', () => {
    expect(
      wateringPlan({ need: 'low', place: 'indoor', humidity: 100, temperature: 0, pot: 60 }).days,
    ).toBe(28);
    expect(
      wateringPlan({ need: 'high', place: 'outdoor', humidity: 0, temperature: 40, pot: 5 }),
    ).toEqual({ ml: 10, days: 2 });
  });
});
