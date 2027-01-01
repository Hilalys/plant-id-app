import type { MouseEvent } from 'react';
import { ListRow } from '@/design-system/components/ListRow';
import { plantPhoto } from '@/data/plants';
import type { Plant } from '@/data/plants';
import styles from './Search.module.css';

type PlantRowsProps = {
  plants: readonly Plant[];
  label: string;
  /** Called when a row is opened (click, tap or Enter). */
  onOpen?: () => void;
  /** Search text to mark in each name. */
  highlight?: string | undefined;
};

/** `search_result_plant` rows: photo, common name, scientific name. */
export function PlantRows({ plants, label, onOpen, highlight }: PlantRowsProps) {
  // One listener for all rows: a link's click also fires for Enter.
  const handleClick = (event: MouseEvent<HTMLUListElement>) => {
    if (event.target instanceof Element && event.target.closest('a')) onOpen?.();
  };
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- delegated from the links inside, which handle keys themselves
    <ul className={styles.rows} aria-label={label} onClick={handleClick}>
      {plants.map((plant) => (
        <li key={plant.id}>
          <ListRow
            to={`/plants/${plant.id}`}
            title={plant.commonName}
            subtitle={plant.scientificName}
            imageSrc={plantPhoto(plant)?.src}
            highlight={highlight}
          />
        </li>
      ))}
    </ul>
  );
}
