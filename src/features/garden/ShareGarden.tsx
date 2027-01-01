import { useState } from 'react';
import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import { Sheet } from '@/design-system/components/Sheet';
import { useCopy } from '@/features/settings/useCopy';
import styles from './ShareGarden.module.css';

/**
 * Invite to Garden (`421:41180`). Sharing one Garden between people needs a
 * server, so the sheet says this is a demo and sends the list of plants as
 * text instead: with the phone's share sheet, or copied where there is none.
 */
export function ShareGarden({ plantNames }: { plantNames: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const [canShare] = useState(() => typeof navigator.share === 'function');
  const { message, setMessage, copy } = useCopy();
  const empty = plantNames.length === 0;
  const text = `Plants in my Garden:\n${plantNames.map((name) => `• ${name}`).join('\n')}`;

  function close() {
    setOpen(false);
    setMessage('');
  }

  async function share() {
    try {
      await navigator.share({ title: 'My Garden', text });
      setMessage('Plant list shared.');
    } catch {
      // Closed the share sheet: nothing to say.
    }
  }

  return (
    <section aria-labelledby="garden-invite">
      <h2 id="garden-invite" className={styles.title}>
        Invite to Garden
      </h2>
      <button
        type="button"
        className={styles.card}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="qr-code" size="feature" className={styles.icon} />
        <span className={styles.text}>
          <span className={styles.name}>Share Access to Garden</span>
          <span className={styles.body}>
            They’ll be able to see your plants and join in on care.
          </span>
        </span>
        <Icon name="chevron-right" size="row" className={styles.chevron} />
      </button>

      <Sheet open={open} onClose={close} title="Share Access to Garden">
        <div className={styles.sheet}>
          <p>
            Caring for one Garden together is a demo: your Garden stays on this device, so nobody
            else can open it.{' '}
            {empty
              ? 'Add a plant first, then you can send your plant list to a friend.'
              : 'You can send your plant list to a friend instead.'}
          </p>
          {!empty && (
            <Button
              fullWidth
              icon={canShare ? 'share' : 'copy'}
              onClick={() => void (canShare ? share() : copy(text, 'Plant list'))}
            >
              {canShare ? 'Send plant list' : 'Copy plant list'}
            </Button>
          )}
          <p role="status">{message}</p>
        </div>
      </Sheet>
    </section>
  );
}
