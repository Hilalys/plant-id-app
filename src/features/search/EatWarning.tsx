import { Icon } from '@/design-system/components/Icon';
import { EAT_WARNING } from '@/data/categories';
import styles from './Search.module.css';

/**
 * The plain line on Edible Plants, Vegetables & Fruits and Mushrooms.
 * The icon and the words carry it, not the red alone.
 */
export function EatWarning() {
  return (
    <p className={styles.warning}>
      <Icon name="warning" className={styles.warningIcon} />
      <span>{EAT_WARNING}</span>
    </p>
  );
}
