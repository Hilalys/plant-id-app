import { useState } from 'react';
import { figmaImage } from '@/lib/images';
import styles from './AiOrb.module.css';

type AiOrbProps = {
  /** Big on the start screen, small above a chat. */
  size: 'lg' | 'sm';
  /** An answer is on its way: the orb moves faster. */
  busy: boolean;
};

/**
 * Hilal's green orb, alive: the greens from the frame drift inside
 * the ball under its fine wave lines, and thin rings spread from it like
 * ripples on water. The page around it stays clear. The big one moves all
 * the time, so a tap pauses it (WCAG 2.2.2); the small one moves only while
 * an answer is on its way. With reduced motion it stays still.
 */
export function AiOrb({ size, busy }: AiOrbProps) {
  const [paused, setPaused] = useState(false);
  const moving = size === 'lg' ? !paused : busy;
  const orb = [
    styles.orb,
    size === 'lg' ? styles.lg : styles.sm,
    busy && styles.busy,
    !moving && styles.still,
  ];

  return (
    <div className={orb.filter(Boolean).join(' ')}>
      <div aria-hidden="true">
        <span className={styles.ring} />
        <span className={styles.ring} />
        <span className={styles.ring} />
        <span className={styles.ball}>
          <span className={`${styles.blob} ${styles.blobDeep}`} />
          <span className={`${styles.blob} ${styles.blobLight}`} />
          <span className={`${styles.blob} ${styles.blobMint}`} />
          <img src={figmaImage('ai/orb-waves')} alt="" className={styles.waves} />
        </span>
      </div>
      {size === 'lg' && (
        <button
          type="button"
          className={styles.toggle}
          aria-label={paused ? 'Play the animation' : 'Pause the animation'}
          onClick={() => setPaused(!paused)}
        >
          <span className={paused ? styles.playGlyph : styles.pauseGlyph} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
