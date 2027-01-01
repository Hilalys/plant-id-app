import { NavLink } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './TabBar.module.css';

export type TabBarItem = {
  to: string;
  label: string;
  icon: IconName;
};

export type TabBarProps = {
  /** Four destinations: two on each side of the Scan button. */
  items: readonly [TabBarItem, TabBarItem, TabBarItem, TabBarItem];
  /** The raised Scan button in the middle. */
  scan: Omit<TabBarItem, 'icon'>;
  /** Names the navigation landmark. */
  label?: string;
  className?: string | undefined;
};

function navClass(base: string | undefined) {
  return ({ isActive }: { isActive: boolean }) =>
    [base, isActive && styles.active].filter(Boolean).join(' ');
}

/**
 * Tab bar from Figma with the raised Scan button in the middle (Fitts's law:
 * the main action is the biggest, most central target). The current page is
 * marked with aria-current and shown in green and medium weight.
 */
export function TabBar({ items, scan, label = 'Main', className }: TabBarProps) {
  const [first, second, third, fourth] = items;
  const renderItem = (item: TabBarItem) => (
    <li key={item.to} className={styles.item}>
      <NavLink to={item.to} className={navClass(styles.link)}>
        <Icon name={item.icon} size="md" />
        <span className={styles.label}>{item.label}</span>
      </NavLink>
    </li>
  );

  return (
    <nav aria-label={label} className={[styles.bar, className].filter(Boolean).join(' ')}>
      <ul className={styles.list}>
        {renderItem(first)}
        {renderItem(second)}
        <li className={styles.item}>
          <NavLink to={scan.to} className={navClass(`${styles.link} ${styles.scan}`)}>
            <span className={styles.scanButton}>
              <Icon name="scan" size="md" />
            </span>
            <span className={styles.label}>{scan.label}</span>
          </NavLink>
        </li>
        {renderItem(third)}
        {renderItem(fourth)}
      </ul>
    </nav>
  );
}
