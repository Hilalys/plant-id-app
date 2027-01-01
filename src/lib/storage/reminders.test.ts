import 'fake-indexeddb/auto';
import { closeDatabase } from './database';
import {
  addReminder,
  deleteReminder,
  listReminders,
  onRemindersChange,
  saveReminder,
} from './reminders';

beforeEach(async () => {
  await closeDatabase();
  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase('plant-id');
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
  });
});

const base = { plantId: 'aloe-vera', task: 'water', everyDays: 14, time: '09:00' } as const;

describe('reminder storage', () => {
  it('lists reminders soonest first and tells open screens about changes', async () => {
    const listener = vi.fn();
    const stop = onRemindersChange(listener);
    const later = await addReminder({ ...base, nextDue: 2_000 });
    await addReminder({ ...base, task: 'mist', nextDue: 1_000 });
    expect((await listReminders()).map((r) => r.task)).toEqual(['mist', 'water']);

    await saveReminder({ ...later, nextDue: 500 });
    expect((await listReminders())[0]?.id).toBe(later.id);
    await deleteReminder(later.id);
    expect(await listReminders()).toHaveLength(1);
    expect(listener).toHaveBeenCalledTimes(4);
    stop();
  });
});
