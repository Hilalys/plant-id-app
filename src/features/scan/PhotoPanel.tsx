import type { Ref } from 'react';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import type { Identification } from './useIdentification';
import styles from './ScanPage.module.css';

export type PhotoPanelProps = {
  photoUrl: string;
  identification: Identification;
  headingRef: Ref<HTMLHeadingElement>;
  onTakeAnother: () => void;
  onRetry: () => void;
};

function title(state: Identification): string {
  switch (state.status) {
    case 'idle':
      return 'Photo ready';
    case 'working':
      return 'Scanning';
    case 'failed':
      return state.offline ? "You're offline" : "Identification didn't work";
    case 'done':
      return 'Opening the result…';
  }
}

/**
 * The photo when identifying it failed (with "Try again"). Offline, it says
 * why: the model downloads once, on the first scan. While it runs,
 * ScanningView covers the screen; a finished scan returns to the camera
 * with a ResultCard.
 */
export function PhotoPanel({
  photoUrl,
  identification: state,
  headingRef,
  onTakeAnother,
  onRetry,
}: PhotoPanelProps) {
  return (
    <Card className={styles.panel}>
      <img className={styles.photo} src={photoUrl} alt="Your scan" />
      <h2 ref={headingRef} tabIndex={-1} className={styles.panelTitle}>
        {title(state)}
      </h2>

      {state.status === 'failed' && (
        <p className={styles.panelBody}>
          {state.offline
            ? 'The plant identifier downloads the first time you scan, and it isn’t on this device yet. Connect to the internet, then try again.'
            : 'This photo couldn’t be checked. Try again, or choose a different photo. If it keeps failing, reload the page.'}
        </p>
      )}

      <div className={styles.panelActions}>
        {state.status === 'failed' && (
          <Button size="small" onClick={onRetry}>
            Try again
          </Button>
        )}
        <Button variant="secondary" size="small" onClick={onTakeAnother}>
          Take another
        </Button>
      </div>
    </Card>
  );
}
