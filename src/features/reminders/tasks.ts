import type { Choice } from '@/design-system/components/ChoiceList';
import { getPlant, plantPhoto } from '@/data/plants';
import type { CareTask } from '@/lib/reminders';
import type { Reminder } from '@/lib/storage';

/** Set_reminder_subject: what the reminder is for. */
export const TASK_CHOICES: readonly Choice<CareTask>[] = [
  { value: 'water', label: 'Water' },
  { value: 'fertilise', label: 'Feed', description: 'Plant food, in the growing season' },
  { value: 'mist', label: 'Mist', description: 'For plants that like humid air' },
  { value: 'rotate', label: 'Turn the pot', description: 'So it grows evenly' },
  { value: 'repot', label: 'Check if it needs repotting' },
];

export const TASK_VERB: Record<CareTask, string> = {
  water: 'Water',
  fertilise: 'Feed',
  mist: 'Mist',
  rotate: 'Turn',
  repot: 'Check the pot of',
};

/** How often, in days; a short list beats typing a number on a phone. */
export const EVERY_DAYS = [1, 2, 3, 5, 7, 10, 14, 21, 30, 60, 90] as const;

export function everyText(days: number): string {
  if (days === 1) return 'Every day';
  if (days === 7) return 'Every week';
  if (days === 14) return 'Every 2 weeks';
  return `Every ${days} days`;
}

/** "Water Golden pothos". */
export function reminderTitle(reminder: Reminder): string {
  const plant = getPlant(reminder.plantId);
  return `${TASK_VERB[reminder.task]} ${plant?.commonName ?? reminder.plantName ?? 'your plant'}`;
}

/** The plant's photo, for the row; undefined for a scanned plant we have no notes on. */
export function reminderPhoto(reminder: Reminder): string | undefined {
  const plant = getPlant(reminder.plantId);
  return plant && plantPhoto(plant)?.src;
}

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

/** A time the way this device writes it: "9:00 AM" or "09:00". */
export function timeText(time: Date | number): string {
  return timeFormat.format(time);
}
