import { Icon } from '@/design-system/components/Icon';
import { dangerLabel } from '@/data/mushrooms';
import type { MushroomDanger } from '@/data/mushrooms';
import styles from './Mushroom.module.css';

export type DangerBadgeProps = {
  danger: MushroomDanger;
};

/**
 * The red badge on the photo's top corner (Figma: "Highly Poisonous"). White
 * text on red, with an icon. None for mushrooms not on the poison lists,
 * never a "safe" badge.
 */
export function DangerBadge({ danger }: DangerBadgeProps) {
  const label = dangerLabel[danger];
  return label ? (
    <span className={styles.badge}>
      <Icon name="warning" size="sm" />
      {label}
    </span>
  ) : null;
}
