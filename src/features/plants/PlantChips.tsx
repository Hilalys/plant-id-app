import { Chip } from '@/design-system/components/Chip';
import {
  difficultyLabel,
  isWarning,
  lightLabel,
  petToxicityLabel,
  waterLabel,
} from '@/data/plants';
import type { Plant } from '@/data/plants';
import styles from './PlantPage.module.css';

export type PlantChipsProps = {
  plant: Plant;
};

/**
 * The four chips under the name on Plant Page: care, light, water and pets.
 * The pet chip turns into the red warning chip when the plant is toxic.
 */
export function PlantChips({ plant }: PlantChipsProps) {
  const pets = plant.toxicity.pets.level;
  return (
    <ul className={styles.chips} aria-label="At a glance">
      <li>
        <Chip icon="leaf">{difficultyLabel[plant.difficulty.level]}</Chip>
      </li>
      <li>
        <Chip icon="light">{lightLabel[plant.light.level]}</Chip>
      </li>
      <li>
        <Chip icon="water">{waterLabel[plant.water.level]}</Chip>
      </li>
      <li>
        {isWarning(pets) ? (
          <Chip tone="warning">{petToxicityLabel[pets]}</Chip>
        ) : (
          <Chip icon="pet">{petToxicityLabel[pets]}</Chip>
        )}
      </li>
    </ul>
  );
}
