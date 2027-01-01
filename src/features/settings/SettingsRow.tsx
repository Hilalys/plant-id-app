import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './SettingsPage.module.css';

type CommonProps = {
  icon: IconName;
  label: string;
};

/** A Settings row that opens another screen: icon, label, optional value, chevron. */
export function SettingsLinkRow({
  icon,
  label,
  to,
  value,
  state,
}: CommonProps & { to: string; value?: string | undefined; state?: unknown }) {
  return (
    <Link to={to} state={state} className={styles.row}>
      <Icon name={icon} size="row" className={styles.rowIcon} />
      <span className={styles.rowLabel}>{label}</span>
      {value && <span className={styles.rowValue}>{value}</span>}
      <Icon name="chevron-right" size="row" className={styles.chevron} />
    </Link>
  );
}

/** A Settings row that does something here (Log out): icon and label, no chevron. */
export function SettingsButtonRow({
  icon,
  label,
  onClick,
  value,
  tone = 'default',
}: CommonProps & {
  onClick: () => void;
  /** Shown on the right ("52 MB"). */
  value?: string | undefined;
  tone?: 'default' | 'danger';
}) {
  return (
    <button
      type="button"
      className={[styles.row, tone === 'danger' && styles.danger].filter(Boolean).join(' ')}
      onClick={onClick}
    >
      <Icon name={icon} size="row" className={styles.rowIcon} />
      <span className={styles.rowLabel}>{label}</span>
      {value && <span className={styles.rowValue}>{value}</span>}
    </button>
  );
}

/** A row with its own control on the right (User ID's copy button). */
export function SettingsInfoRow({ icon, label, children }: CommonProps & { children: ReactNode }) {
  return (
    <div className={styles.row}>
      <Icon name={icon} size="row" className={styles.rowIcon} />
      <span className={styles.rowLabel}>{label}</span>
      {children}
    </div>
  );
}
