import { Icon } from '@/design-system/components/Icon';
import styles from './Mushroom.module.css';

/**
 * Hilal's warning line from the Figma frames, on every mushroom result and
 * page. It can't be closed; the icon and the word "Warning" carry the
 * meaning, not the red alone.
 */
export function MushroomWarning() {
  return (
    <p className={styles.warning}>
      <Icon name="warning-circle" className={styles.warningIcon} />
      <span>
        Warning: Don&apos;t eat or touch mushrooms based on app ID. Some are highly toxic. Always
        consult an expert.
      </span>
    </p>
  );
}
