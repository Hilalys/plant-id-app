import { Icon } from '@/design-system/components/Icon';
import { onsetText } from '@/data/mushrooms';
import type { Mushroom } from '@/data/mushrooms';
import styles from './Mushroom.module.css';

/**
 * The Toxicity tab: what a dangerous mushroom does, its toxin and how soon
 * signs start. For the rest, why "not on the lists" never means safe.
 * Always ends with what to do if someone may have eaten one.
 */
export function MushroomToxicity({ mushroom }: { mushroom: Mushroom }) {
  return (
    <div className={styles.panel}>
      {mushroom.danger === 'not-listed' ? (
        <p className={styles.body}>
          This mushroom isn&apos;t on the poison lists we checked. That doesn&apos;t make it safe: a
          mistaken identification can be deadly, and a missing &ldquo;Poisonous&rdquo; label never
          means safe.
        </p>
      ) : (
        <>
          <p className={styles.danger}>
            <Icon name="warning" size="sm" />
            <span>{mushroom.dangerText}</span>
          </p>
          {mushroom.toxin && (
            <p className={styles.body}>
              <strong>Toxin:</strong> {mushroom.toxin}.
            </p>
          )}
          {mushroom.onset && <p className={styles.body}>{onsetText[mushroom.onset]}</p>}
        </>
      )}
      <p className={styles.body}>
        If someone may have eaten a wild mushroom, call poison control or emergency services right
        away, even before any signs start, and keep a piece of the mushroom.
      </p>
    </div>
  );
}
