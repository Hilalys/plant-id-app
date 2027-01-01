import { greetingFor } from './greeting';

const at = (hour: number) => new Date(2026, 11, 13, hour, 30);

describe('greetingFor', () => {
  it.each([
    [5, 'Good Morning'],
    [11, 'Good Morning'],
    [12, 'Good Afternoon'],
    [17, 'Good Afternoon'],
    [18, 'Good Evening'],
    [23, 'Good Evening'],
    [2, 'Good Evening'],
  ])('at %i:30 says %s', (hour, expected) => {
    expect(greetingFor(at(hour))).toBe(expected);
  });
});
