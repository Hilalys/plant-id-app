import type { ReactNode } from 'react';
import type { MushroomDanger } from '@/data/mushrooms';
import { DangerBadge } from './DangerBadge';
import styles from './Mushroom.module.css';

export type BadgedPhotoProps = {
  /** The photo (an img); it keeps its own size and corners. */
  children: ReactNode;
  /** Unknown for mushrooms we have no notes on: then no badge. */
  danger: MushroomDanger | undefined;
};

/** A photo with the danger badge over its top corner, as in the Figma frames. */
export function BadgedPhoto({ children, danger }: BadgedPhotoProps) {
  return (
    <div className={styles.photoFrame}>
      {children}
      {danger && (
        <span className={styles.badgeSpot}>
          <DangerBadge danger={danger} />
        </span>
      )}
    </div>
  );
}
