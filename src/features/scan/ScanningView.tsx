import { useEffect, useState } from 'react';
import type { Ref } from 'react';
import { Button } from '@/design-system/components/Button';
import type { ModelStatus } from '@/lib/model';
import styles from './ScanningView.module.css';

/** ms; after this long without an answer, say so and point at Cancel. */
export const SLOW_AFTER = 10_000;

export type ScanningViewProps = {
  photoUrl: string;
  headingRef: Ref<HTMLHeadingElement>;
  /** While the model is still downloading, the screen shows how far along it is. */
  model: ModelStatus;
  /** What is being identified: "plant" or "mushroom". */
  subject?: string;
  /** Stops waiting for this photo and goes back to the camera. */
  onCancel: () => void;
};

/**
 * Scan_loading: the photo, blurred, behind "Scanning" and Hilal's Spinner
 * Pulse 4: four dots that take turns in green, one growing, while the model works. With reduced motion the dots hold
 * still; the words carry the meaning either way. Cancel (not in Figma) is
 * the way out if a scan takes too long, since this covers the whole screen;
 * Escape does the same. The first scan also shows the model download.
 */
export function ScanningView({
  photoUrl,
  headingRef,
  model,
  subject = 'plant',
  onCancel,
}: ScanningViewProps) {
  const loading = model.state === 'loading';
  const [slow, setSlow] = useState(false);

  // Count from when identifying starts; a download shows its own progress.
  useEffect(() => {
    if (loading) return undefined;
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER);
    return () => window.clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    const cancelOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', cancelOnEscape);
    return () => document.removeEventListener('keydown', cancelOnEscape);
  }, [onCancel]);

  return (
    <section className={styles.scanning} aria-busy="true" aria-labelledby="scanning-title">
      <img className={styles.backdrop} src={photoUrl} alt="" />
      <h2 id="scanning-title" ref={headingRef} tabIndex={-1} className={styles.title}>
        Scanning
      </h2>
      <span className={styles.dots} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
      <div className={styles.end}>
        <div className={styles.message}>
          {loading ? (
            <>
              <label htmlFor="model-progress" className={styles.caption}>
                Getting the {subject} identifier ready. This happens once.
              </label>
              <progress
                id="model-progress"
                className={styles.progress}
                max={1}
                value={model.progress ?? undefined}
              />
            </>
          ) : (
            <p className={styles.caption}>
              We try to identify the {subject} based on the photo you took.
            </p>
          )}
          <p className={styles.caption} role="status">
            {slow && !loading
              ? 'This is taking longer than usual. You can cancel and try again.'
              : ''}
          </p>
        </div>
        <Button variant="text" className={styles.cancel} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </section>
  );
}
