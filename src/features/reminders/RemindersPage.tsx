import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, ButtonLink } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { EmptyState } from '@/design-system/components/EmptyState';
import { Icon } from '@/design-system/components/Icon';
import { IconButton } from '@/design-system/components/IconButton';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { Toast } from '@/design-system/components/Toast';
import { isDue, nextAfterDone, reminderToIcs } from '@/lib/reminders';
import { deleteReminder, saveReminder } from '@/lib/storage';
import type { Reminder } from '@/lib/storage';
import { markRemindersSeen } from './remindersSeen';
import { everyText, reminderPhoto, reminderTitle, timeText } from './tasks';
import { useNow } from './useNow';
import { useReminders } from './useReminders';
import styles from './Reminders.module.css';

const dayFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

/** Hands the reminder to the phone's calendar as an .ics file. */
function downloadIcs(reminder: Reminder) {
  const ics = reminderToIcs({ ...reminder, title: reminderTitle(reminder) });
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${reminderTitle(reminder)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Reminders (`Reminders`): soonest first, with what's due now marked.
 * They show in the app; "Add to calendar" lets the phone notify too.
 */
export function RemindersPage() {
  const reminders = useReminders();
  const location = useLocation();
  const navigate = useNavigate();
  const saved = (location.state as { saved?: boolean } | null)?.saved === true;
  const [notice, setNotice] = useState<{ message: string; removed?: Reminder }>(
    saved ? { message: 'Reminder saved.' } : { message: '' },
  );
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));
  const now = useNow();
  useEffect(markRemindersSeen, []);

  async function remove(reminder: Reminder) {
    await deleteReminder(reminder.id);
    setNotice({ message: `${reminderTitle(reminder)}: reminder deleted.`, removed: reminder });
  }

  async function done(reminder: Reminder) {
    const nextDue = nextAfterDone(reminder, Date.now());
    await saveReminder({ ...reminder, nextDue });
    setNotice({ message: `Done. Next time: ${dayFormat.format(nextDue)}.` });
  }

  return (
    <div className={styles.screen}>
      <ScreenHeader title="Reminders" onBack={goBack} />

      {reminders.status === 'unavailable' && (
        <Card>
          <p>
            This browser isn&apos;t letting the app save on this device, so reminders can&apos;t be
            kept. Private browsing often blocks it.
          </p>
        </Card>
      )}

      {reminders.status === 'ready' && reminders.reminders.length === 0 && (
        <EmptyState title="No reminders yet">
          <p>
            Reminders show here when they&apos;re due. To get a notification on your phone, add them
            to your calendar.
          </p>
        </EmptyState>
      )}

      {reminders.status === 'ready' && reminders.reminders.length > 0 && (
        <ul className={styles.list} aria-label="Your reminders">
          {reminders.reminders.map((reminder) => {
            const due = isDue(reminder.nextDue, now);
            const title = reminderTitle(reminder);
            const photo = reminderPhoto(reminder);
            return (
              <li key={reminder.id}>
                <Card as="article" className={styles.reminder} aria-label={title}>
                  {photo && (
                    <img
                      src={photo}
                      alt=""
                      className={styles.reminderPhoto}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <div className={styles.reminderText}>
                    <h2 className={styles.reminderTitle}>{title}</h2>
                    <p className={styles.note}>
                      {everyText(reminder.everyDays)}, {timeText(reminder.nextDue)}
                    </p>
                    {due ? (
                      <p className={styles.due}>
                        <Icon name="reminder" size="sm" />
                        Due now
                      </p>
                    ) : (
                      <p className={styles.note}>Next: {dayFormat.format(reminder.nextDue)}</p>
                    )}
                  </div>
                  <IconButton
                    icon="delete"
                    label={`Delete reminder: ${title}`}
                    onClick={() => void remove(reminder)}
                  />
                  <div className={styles.actions}>
                    {due && (
                      <Button
                        variant="secondary"
                        size="small"
                        icon="check"
                        onClick={() => void done(reminder)}
                      >
                        Done
                      </Button>
                    )}
                    <Button
                      variant="text"
                      size="small"
                      icon="calendar"
                      onClick={() => downloadIcs(reminder)}
                    >
                      Add to calendar
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <ButtonLink to="/reminders/new" fullWidth>
        New reminder
      </ButtonLink>

      <Toast
        message={notice.message}
        {...(notice.removed && {
          actionLabel: 'Undo',
          onAction: () => {
            const removed = notice.removed;
            setNotice({ message: '' });
            if (removed) void saveReminder(removed);
          },
        })}
        onDismiss={() => setNotice({ message: '' })}
        focusAction={Boolean(notice.removed)}
      />
    </div>
  );
}
