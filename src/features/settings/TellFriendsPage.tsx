import { useState } from 'react';
import { Button } from '@/design-system/components/Button';
import { Toast } from '@/design-system/components/Toast';
import { appLink } from './settingsItems';
import { SettingsSubpage } from './SettingsSubpage';
import { useCopy } from './useCopy';
import styles from './SettingsPage.module.css';

/**
 * `Tell Friends`: share a link to the app with the phone's share sheet, or
 * copy it where sharing isn't available.
 */
export function TellFriendsPage() {
  const link = appLink();
  const { message, setMessage, copy } = useCopy();
  const [canShare] = useState(() => typeof navigator.share === 'function');

  async function share() {
    try {
      await navigator.share({
        title: 'Plant ID',
        text: 'Identify plants and mushrooms from a photo, right on your phone.',
        url: link,
      });
      setMessage('Thanks for sharing Plant ID.');
    } catch {
      // Closed the share sheet: nothing to say.
    }
  }

  return (
    <SettingsSubpage title="Tell Friends">
      <div className={styles.text}>
        <p>
          Know someone with a windowsill full of plants, or a garden they’re curious about? Send
          them Plant ID.
        </p>
        <p className={styles.muted}>
          Link: <span className={styles.link}>{link}</span>
        </p>
      </div>
      {canShare ? (
        <Button fullWidth icon="share" onClick={() => void share()}>
          Share Plant ID
        </Button>
      ) : (
        <Button fullWidth icon="copy" onClick={() => void copy(link, 'Link')}>
          Copy link
        </Button>
      )}
      <Toast message={message} onDismiss={() => setMessage('')} />
    </SettingsSubpage>
  );
}
