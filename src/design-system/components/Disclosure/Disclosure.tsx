import type { ReactNode } from 'react';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './Disclosure.module.css';

export type DisclosureProps = {
  /** Shown as a level 3 heading, also while closed. */
  title: string;
  icon: IconName;
  defaultOpen?: boolean;
  children: ReactNode;
};

/**
 * A card that opens and closes ("Watering & Soil" on the Plant Page). The
 * native element brings the keyboard, screen reader and find-in-page support.
 */
export function Disclosure({ title, icon, defaultOpen = false, children }: DisclosureProps) {
  return (
    <details className={styles.card} open={defaultOpen}>
      <summary className={styles.summary}>
        <span className={styles.tile}>
          <Icon name={icon} size="row" />
        </span>
        <h3 className={styles.title}>{title}</h3>
        <Icon name="chevron-down" size="row" className={styles.chevron} />
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  );
}
