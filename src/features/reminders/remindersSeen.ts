import { createLocalStore } from '@/lib/localStore';

/** Whether Reminders has been opened on this device: the bell's dot goes away. */
const store = createLocalStore('plant-id:reminders-seen', (raw) => raw === true, false);

export const useRemindersSeen = store.use;
export const markRemindersSeen = () => store.set(true);
