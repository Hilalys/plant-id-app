import { ListRow } from '@/design-system/components/ListRow';
import { usePhotoUrl } from '@/features/scan/result/usePhotoUrl';
import { FROM_GARDEN } from './gardenItem';
import type { GardenItem } from './gardenItem';

/** One plant in the Garden list: our photo of it, or your own for a scanned plant. */
export function GardenRow({ item }: { item: GardenItem }) {
  const { entry, commonName, scientificName, href, photoSrc } = item;
  const scanPhoto = usePhotoUrl(entry.photo);
  return (
    <ListRow
      to={href}
      state={FROM_GARDEN}
      title={entry.nickname ?? commonName}
      subtitle={entry.nickname ? commonName : scientificName}
      imageSrc={photoSrc ?? scanPhoto}
    />
  );
}
