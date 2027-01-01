import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import { MAX_PHOTOS } from '@/lib/model';
import styles from './PhotoTray.module.css';

export type TrayPhoto = { readonly url: string; readonly blob: Blob };

export type PhotoTrayProps = {
  photos: readonly TrayPhoto[];
  onRemove: (index: number) => void;
  /** Opens the photo picker: the "+" slot, and the way in without a camera. */
  onAdd: () => void;
  onIdentify: () => void;
};

/**
 * Scan_multiple_plant: the photos taken so far sit above the mode switch,
 * with a "+" slot for the next one, up to three. Each photo can be removed.
 * "Identify" appears once there's a photo, so the person decides when they
 * have enough views (a leaf, a flower, the whole plant).
 */
export function PhotoTray({ photos, onRemove, onAdd, onIdentify }: PhotoTrayProps) {
  const full = photos.length >= MAX_PHOTOS;

  return (
    <section className={styles.tray} aria-labelledby="tray-title">
      <h2 id="tray-title" className={styles.title}>
        {photos.length === 0
          ? `Add up to ${MAX_PHOTOS} photos of one plant`
          : `${photos.length} of ${MAX_PHOTOS} photos`}
      </h2>
      <ul className={styles.slots}>
        {photos.map((photo, index) => (
          <li key={photo.url} className={styles.slot}>
            <img src={photo.url} alt="" className={styles.image} />
            <button
              type="button"
              className={styles.remove}
              aria-label={`Remove photo ${index + 1}`}
              onClick={() => onRemove(index)}
            >
              <Icon name="close" size="sm" />
            </button>
          </li>
        ))}
        {!full && (
          <li className={styles.slot}>
            <button type="button" className={styles.add} onClick={onAdd}>
              <Icon name="add" size="lg" />
              <span className="visually-hidden">Add a photo from this device</span>
            </button>
          </li>
        )}
      </ul>
      {photos.length > 0 && (
        <Button size="small" icon="scan" onClick={onIdentify}>
          {/* Never just "Identify": that's also the name of a mode right below. */}
          {photos.length === 1 ? 'Identify from 1 photo' : `Identify from ${photos.length} photos`}
        </Button>
      )}
    </section>
  );
}
