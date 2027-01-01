import { ListRow } from '@/design-system/components/ListRow';
import { isDue } from '@/lib/reminders';
import { reminderPhoto, reminderTitle } from './tasks';
import { useNow } from './useNow';
import { useReminders } from './useReminders';

/** On Home: what's due now, as one row to the Reminders screen. Nothing when none are due. */
export function DueReminders({ className }: { className?: string }) {
  const reminders = useReminders();
  const now = useNow();
  if (reminders.status !== 'ready') return null;
  const due = reminders.reminders.filter((reminder) => isDue(reminder.nextDue, now));
  if (due.length === 0) return null;
  return (
    <ListRow
      to="/reminders"
      title={due.length === 1 ? '1 reminder due' : `${due.length} reminders due`}
      subtitle={due.map(reminderTitle).join(', ')}
      imageSrc={due[0] && reminderPhoto(due[0])}
      fallbackIcon="reminder"
      className={className}
    />
  );
}
