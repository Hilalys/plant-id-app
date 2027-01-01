import { useState } from 'react';
import type { Ref } from 'react';
import { ChoiceList } from '@/design-system/components/ChoiceList';
import { SearchField } from '@/design-system/components/SearchField';
import { getPlant, plantPhoto, plants } from '@/data/plants';
import { useGarden } from '@/features/garden/useGarden';
import { searchPlants } from '@/features/search/searchPlants';
import { TITLES } from './steps';
import styles from './WaterCalculator.module.css';

const byName = [...plants].sort((a, b) => a.commonName.localeCompare(b.commonName));

type PlantStepProps = {
  value: string | undefined;
  onChange: (plantId: string) => void;
  error: string | undefined;
  firstRef: Ref<HTMLInputElement>;
};

/** `Water_calculator 1`: every plant to scroll through, your Garden's first, and a search. */
export function PlantStep({ value, onChange, error, firstRef }: PlantStepProps) {
  const garden = useGarden();
  const [query, setQuery] = useState('');
  const text = query.trim();

  const fromGarden =
    garden.status === 'ready'
      ? garden.entries.flatMap((entry) => getPlant(entry.plantId) ?? [])
      : [];
  const shown = text ? searchPlants(text) : [...new Set([...fromGarden, ...byName])];

  return (
    <div className={styles.step}>
      <SearchField
        label="Find a plant"
        placeholder="Search plants by name"
        value={query}
        onValueChange={setQuery}
      />
      <p className="visually-hidden" role="status">
        {text && shown.length > 0 && `${shown.length} found`}
      </p>
      {shown.length > 0 ? (
        <ChoiceList
          legend={TITLES.plant}
          hideLegend
          choices={shown.map((plant) => ({
            value: plant.id,
            label: plant.commonName,
            imageSrc: plantPhoto(plant)?.src,
          }))}
          value={value}
          onChange={onChange}
          error={error}
          firstRef={firstRef}
        />
      ) : (
        <p className={styles.note} role="status">
          Nothing came up for “{text}”. Try another name.
        </p>
      )}
    </div>
  );
}
