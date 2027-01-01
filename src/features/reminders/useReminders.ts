import { useEffect, useState } from 'react';
import { listReminders, onRemindersChange } from '@/lib/storage';
import type { Reminder } from '@/lib/storage';

export type RemindersState =
  { status: 'loading' } | { status: 'ready'; reminders: Reminder[] } | { status: 'unavailable' };

/** Saved reminders, soonest first, kept up to date when they change. */
export function useReminders(): RemindersState {
  const [state, setState] = useState<RemindersState>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    const load = () => {
      listReminders().then(
        (reminders) => active && setState({ status: 'ready', reminders }),
        () => active && setState({ status: 'unavailable' }),
      );
    };
    load();
    const unsubscribe = onRemindersChange(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  return state;
}
