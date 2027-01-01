import { Icon } from '@/design-system/components/Icon';
import {
  careGroups,
  lightLabel,
  pests,
  plantProfile,
  temperatureLabel,
  waterInShort,
} from '@/data/plants';
import type { Plant } from '@/data/plants';
import { FactTable } from './FactTable';
import type { Fact } from './FactTable';
import { PlantSafety } from './PlantSafety';
import styles from './PlantPage.module.css';

export type PlantOverviewProps = {
  plant: Plant;
};

/** Overview tab: a few sentences, the facts to grasp at a glance, one surprise, then Safety. */
export function PlantOverview({ plant }: PlantOverviewProps) {
  const profile = plantProfile(plant);
  const care = careGroups[profile.group];
  const facts: Fact[] = [
    { name: 'Temperature', icon: 'temperature', value: temperatureLabel(profile.temperature) },
    { name: 'Sunlight', icon: 'light', value: lightLabel[plant.light.level] },
    { name: 'Water', icon: 'water', value: waterInShort(plant) },
    { name: 'Repotting', icon: 'plant-pot', value: care.repotting.label },
    { name: 'Fertilizing', icon: 'sprout', value: care.feeding.label },
    {
      name: 'Pests',
      icon: 'bug',
      value: sentence(profile.pests.map((id) => pests[id].label)) || 'Rarely has any',
    },
  ];

  return (
    <>
      <p className={styles.summary}>{plant.summary}</p>
      <section className={styles.section} aria-labelledby="plant-facts">
        <h3 id="plant-facts" className={styles.sectionTitle}>
          Quick facts
        </h3>
        <FactTable facts={facts} />
      </section>
      <section className={styles.didYouKnow} aria-labelledby="plant-did-you-know">
        <h3 id="plant-did-you-know" className={styles.didYouKnowTitle}>
          <Icon name="lightbulb" size="row" />
          Did you know?
        </h3>
        <p>{profile.fact}</p>
      </section>
      <PlantSafety plant={plant} />
    </>
  );
}

/** "Scale insects, mealybugs, spider mites" */
function sentence(items: readonly string[]): string {
  return items.map((item, index) => (index === 0 ? item : item.toLowerCase())).join(', ');
}
