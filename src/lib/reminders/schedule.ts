/**
 * Care reminders: when the next one is due, and a calendar
 * file for it. Times are the person's local wall-clock time ("09:00 every
 * 7 days"), so the calendar file uses floating local times, no time zone.
 */
export type CareTask = 'water' | 'fertilise' | 'mist' | 'rotate' | 'repot';

export interface ReminderTiming {
  /** Every this many days, 1 to 90. */
  readonly everyDays: number;
  /** "HH:MM", 24-hour. */
  readonly time: string;
}

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseTime(time: string): [number, number] {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return [hours, minutes];
}

/** The first reminder: on the start date ("YYYY-MM-DD") at the time, local. */
export function firstDue(startDate: string, time: string): number {
  const [year = 1970, month = 1, day = 1] = startDate.split('-').map(Number);
  const [hours, minutes] = parseTime(time);
  return new Date(year, month - 1, day, hours, minutes).getTime();
}

/** Has the reminder's time come? */
export function isDue(nextDue: number, now = Date.now()): boolean {
  return nextDue <= now;
}

/**
 * After "Done": the next time, counted from today, so a late "Done" doesn't
 * leave a pile of missed reminders. Uses calendar days, so clock changes
 * don't shift the time of day.
 */
export function nextAfterDone({ everyDays, time }: ReminderTiming, now = Date.now()): number {
  const today = new Date(now);
  const [hours, minutes] = parseTime(time);
  return new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + everyDays,
    hours,
    minutes,
  ).getTime();
}

const pad = (value: number) => String(value).padStart(2, '0');

function icsDate(time: number): string {
  const d = new Date(time);
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
}

/** Commas, semicolons and backslashes are special in calendar text. */
function icsText(text: string): string {
  return text.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\n/g, '\\n');
}

export interface CalendarReminder extends ReminderTiming {
  readonly id: string;
  readonly nextDue: number;
  /** "Water Golden pothos". */
  readonly title: string;
}

/**
 * A repeating calendar event with an alert, as an .ics file. The phone's
 * calendar then notifies, even with the app closed (no server needed).
 */
export function reminderToIcs(reminder: CalendarReminder, now = Date.now()): string {
  const utc = new Date(now)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Plant ID//Reminders//EN',
    'BEGIN:VEVENT',
    `UID:${reminder.id}@plant-id`,
    `DTSTAMP:${utc}`,
    `DTSTART:${icsDate(reminder.nextDue)}`,
    'DURATION:PT15M',
    `RRULE:FREQ=DAILY;INTERVAL=${reminder.everyDays}`,
    `SUMMARY:${icsText(reminder.title)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(reminder.title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
