import { hasSeenOnboarding, markOnboardingSeen } from './onboarding';

describe('onboarding flag', () => {
  beforeEach(() => localStorage.clear());

  it('is not set at first, and is remembered once marked', () => {
    expect(hasSeenOnboarding()).toBe(false);
    markOnboardingSeen();
    expect(hasSeenOnboarding()).toBe(true);
  });

  it('treats blocked storage as "not seen" without throwing', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    expect(() => markOnboardingSeen(blocked)).not.toThrow();
    expect(hasSeenOnboarding(blocked)).toBe(false);
    expect(hasSeenOnboarding(undefined)).toBe(false);
  });
});
