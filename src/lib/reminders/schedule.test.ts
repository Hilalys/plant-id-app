import { firstDue, isDue, nextAfterDone, reminderToIcs } from './schedule';

describe('reminder schedule', () => {
  it('starts on the chosen date at the chosen local time', () => {
    expect(new Date(firstDue('2026-12-18', '09:30'))).toEqual(new Date(2026, 11, 18, 9, 30));
  });

  it('is due once its time has come', () => {
    const due = new Date(2026, 11, 18, 9).getTime();
    expect(isDue(due, due - 1)).toBe(false);
    expect(isDue(due, due)).toBe(true);
  });

  it('counts the next one from the day it was done, at the same time', () => {
    const doneLate = new Date(2026, 11, 20, 18, 45).getTime();
    expect(new Date(nextAfterDone({ everyDays: 7, time: '09:00' }, doneLate))).toEqual(
      new Date(2026, 11, 27, 9, 0),
    );
  });

  it('writes a repeating calendar event with an alert', () => {
    const ics = reminderToIcs(
      {
        id: 'r1',
        title: 'Water Golden pothos, kitchen',
        everyDays: 7,
        time: '09:00',
        nextDue: new Date(2026, 11, 18, 9, 0).getTime(),
      },
      Date.UTC(2026, 11, 17, 12),
    );
    const lines = ics.split('\r\n');
    expect(lines).toContain('DTSTART:20261218T090000');
    expect(lines).toContain('RRULE:FREQ=DAILY;INTERVAL=7');
    expect(lines).toContain('SUMMARY:Water Golden pothos\\, kitchen');
    expect(lines).toContain('DTSTAMP:20261217T120000Z');
    expect(lines).toContain('BEGIN:VALARM');
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
  });
});
