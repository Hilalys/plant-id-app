import { Toggle } from '@/design-system/components/Toggle';
import { setPreference, usePreferences } from '@/lib/preferences';
import styles from './DownloadToggle.module.css';
import { useDownloadPhotos } from './useDownloadPhotos';

/**
 * "Download all to library" on Garden, Categories and a category. One
 * switch for the whole app: while it's on, each of these screens downloads
 * the photos it lists, so their plants open offline with their picture.
 */
export function DownloadToggle({ photos }: { photos: readonly string[] }) {
  const { downloadLibrary } = usePreferences();
  useDownloadPhotos(downloadLibrary, photos);
  return (
    <Toggle
      className={styles.download}
      label="Download all to library"
      checked={downloadLibrary}
      onCheckedChange={(on) => setPreference('downloadLibrary', on)}
    />
  );
}
