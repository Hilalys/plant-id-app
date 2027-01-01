import { useState } from 'react';
import type { Ref } from 'react';
import { ChoiceList } from '@/design-system/components/ChoiceList';
import { SearchField } from '@/design-system/components/SearchField';
import { getPlant, plantPhoto } from '@/data/plants';
import type { Plant } from '@/data/plants';
import { useGarden } from '@/features/garden/useGarden';
import { searchPlants } from '@/features/search/searchPlants';
import styles from './PlantChoice.module.css';

const MAX_RESULTS = 5;

type PlantChoiceProps = {
  value: string | undefined;
  onChange: (plantId: string) => void;
  error: string | undefined;
  firstRef?: Ref<HTMLInputElement>;
};

/**
 * `Select Plant` (Water calculator, reminders): the plants in your Garden
 * first, as in Figma, and a search for any other plant the app knows.
 */
export function PlantChoice({ value, onChange, error, firstRef }: PlantChoiceProps) {
  const garden = useGarden();
  const [query, setQuery] = useState('');

  const fromGarden =
    garden.status === 'ready'
      ? unique(garden.entries.flatMap((entry) => getPlant(entry.plantId) ?? []))
      : [];
  const found = query.trim() ? searchPlants(query).slice(0, MAX_RESULTS) : [];
  const selected = value ? getPlant(value) : undefined;
  const shown = unique([...(selected ? [selected] : []), ...fromGarden, ...found]);

  return (
    <div className={styles.choice}>
      <SearchField
        label="Find a plant"
        showLabel
        placeholder="Search by name"
        value={query}
        onValueChange={setQuery}
      />
      {shown.length > 0 ? (
        <ChoiceList
          legend={fromGarden.length > 0 && !query ? 'Your Garden' : 'Plants'}
          choices={shown.map((plant) => ({
            value: plant.id,
            label: plant.commonName,
            description: plant.scientificName,
            imageSrc: plantPhoto(plant)?.src,
          }))}
          value={value}
          onChange={onChange}
          error={error}
          {...(firstRef && { firstRef })}
        />
      ) : (
        <p className={error ? styles.error : styles.note} role="status">
          {query.trim()
            ? `Nothing came up for “${query.trim()}”. Try another name.`
            : `${error ? 'Search for your plant to continue.' : 'Search for your plant by name.'} Plants in your Garden are listed here too.`}
        </p>
      )}
    </div>
  );
}

function unique(plants: readonly Plant[]): Plant[] {
  return [...new Map(plants.map((plant) => [plant.id, plant])).values()];
}
