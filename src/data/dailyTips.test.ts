import { dailyTips, tipForDate } from './dailyTips';

describe('daily tips', () => {
  it('gives the same tip all day and a different one the next day', () => {
    const morning = tipForDate(new Date(2026, 11, 13, 7));
    const evening = tipForDate(new Date(2026, 11, 13, 22));
    const tomorrow = tipForDate(new Date(2026, 11, 14, 7));
    expect(morning).toBe(evening);
    expect(tomorrow).not.toBe(morning);
    expect(dailyTips).toContain(morning);
  });

  it('never makes eating, medical or safety claims', () => {
    for (const tip of dailyTips) {
      expect(tip).not.toMatch(/\b(edible|eat|safe|medicine|medical|pain|cure|heal)\b/i);
    }
  });
});
