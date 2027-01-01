import type { Ref } from 'react';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './Reminders.module.css';

type ReminderRowProps = {
  icon: IconName;
  /** What this row sets ("Plant"). */
  label: string;
  /** The answer so far; the row turns green once there is one. */
  value: string | undefined;
  onOpen: () => void;
  error?: string | undefined;
  rowRef?: Ref<HTMLButtonElement>;
};

/** One row of Set Reminder: icon, the question or its answer, Select or Edit. Opens a sheet. */
export function ReminderRow({ icon, label, value, onOpen, error, rowRef }: ReminderRowProps) {
  const errorId = `${label.replaceAll(' ', '-').toLowerCase()}-error`;
  return (
    <li>
      <button
        ref={rowRef}
        type="button"
        className={value ? `${styles.row} ${styles.rowSet}` : styles.row}
        aria-haspopup="dialog"
        aria-describedby={error ? errorId : undefined}
        onClick={onOpen}
      >
        <Icon name={icon} size="row" />
        <span className={styles.rowText}>
          {value ? (
            <>
              <span className="visually-hidden">{label}:</span> {value}
            </>
          ) : (
            label
          )}
        </span>
        <span className={styles.rowHint}>{value ? 'Edit' : 'Select'}</span>
        <Icon name="chevron-right" size="row" className={styles.rowChevron} />
      </button>
      {error && (
        <p id={errorId} className={styles.error}>
          <Icon name="warning" size="sm" />
          {error}
        </p>
      )}
    </li>
  );
}
