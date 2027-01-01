import { Link } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import { useAccount } from '@/lib/account';
import { usePreferences } from '@/lib/preferences';
import { isDue } from '@/lib/reminders';
import { useRemindersSeen } from './remindersSeen';
import { useNow } from './useNow';
import { useReminders } from './useReminders';
import styles from './ReminderBell.module.css';

/**
 * The bell on Home. Its red dot (as in the frame) shows when a reminder is
 * due, and for a new account until Reminders has been opened once. No dot
 * when notifications are off in Settings.
 */
export function ReminderBell({ className }: { className?: string | undefined }) {
  const account = useAccount();
  const { notifications } = usePreferences();
  const seen = useRemindersSeen();
  const reminders = useReminders();
  const now = useNow();
  const due =
    reminders.status === 'ready' &&
    reminders.reminders.some((reminder) => isDue(reminder.nextDue, now));
  const dot = notifications && (due || (account !== null && !seen));
  return (
    <Link to="/reminders" className={className} aria-label={dot ? 'Reminders, new' : 'Reminders'}>
      <span className={styles.bell}>
        <Icon name="bell" size="row" className={styles.icon} />
        {dot && <span className={styles.dot} />}
      </span>
    </Link>
  );
}
