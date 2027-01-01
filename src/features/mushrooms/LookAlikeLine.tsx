import { Link } from 'react-router-dom';
import { dangerLabel } from '@/data/mushrooms';
import type { Mushroom } from '@/data/mushrooms';
import styles from './Mushroom.module.css';

export type LookAlikeLineProps = {
  /** "Dangerous look-alikes", "Often mixed up with"… */
  label: string;
  mushrooms: readonly Mushroom[];
};

/**
 * Look-alikes as one sentence of links, for the result card (every
 * result names toxic look-alikes), where a full list would push the buttons
 * far down. Danger is said in words after each name.
 */
export function LookAlikeLine({ label, mushrooms }: LookAlikeLineProps) {
  return (
    <p className={styles.lookAlikeLine}>
      <strong>{label}:</strong>{' '}
      {mushrooms.map((mushroom, index) => {
        const danger = dangerLabel[mushroom.danger];
        return (
          <span key={mushroom.id}>
            {index > 0 && ', '}
            <Link to={`/mushrooms/${mushroom.id}`} className={styles.inlineLink}>
              {mushroom.commonName}
            </Link>
            {danger && ` (${danger.toLowerCase()})`}
          </span>
        );
      })}
      .
    </p>
  );
}
