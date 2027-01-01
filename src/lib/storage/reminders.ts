import type { CareTask } from '@/lib/reminders';
import { newId, REMINDERS_STORE, run } from './database';

/** One care reminder, kept on this device only. */
export interface Reminder {
  readonly id: string;
  readonly plantId: string;
  /** The plant's name, when it's a scanned plant we have no notes on. */
  readonly plantName?: string;
  readonly task: CareTask;
  readonly everyDays: number;
  /** "HH:MM", local. */
  readonly time: string;
  /** When it is next due, in ms since 1970. */
  readonly nextDue: number;
}

export type NewReminder = Omit<Reminder, 'id'>;

type Listener = () => void;
const listeners = new Set<Listener>();

/** Called after every change, so open screens refresh. Returns an unsubscribe. */
export function onRemindersChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const changed = () => listeners.forEach((listener) => listener());

/** Every reminder, soonest first. */
export function listReminders(): Promise<Reminder[]> {
  return run<Reminder[]>(REMINDERS_STORE, 'readonly', (store) => store.index('nextDue').getAll());
}

export async function addReminder(reminder: NewReminder): Promise<Reminder> {
  const saved: Reminder = { ...reminder, id: newId() };
  await run(REMINDERS_STORE, 'readwrite', (store) => store.add(saved));
  changed();
  return saved;
}

/** Saves a changed reminder (e.g. a new next date after "Done"), or puts a deleted one back. */
export async function saveReminder(reminder: Reminder): Promise<void> {
  await run(REMINDERS_STORE, 'readwrite', (store) => store.put(reminder));
  changed();
}

export async function deleteReminder(id: string): Promise<void> {
  await run(REMINDERS_STORE, 'readwrite', (store) => store.delete(id));
  changed();
}
