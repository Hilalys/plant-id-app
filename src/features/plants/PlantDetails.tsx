import { plantProfile } from '@/data/plants';
import type { Plant } from '@/data/plants';
import { FactTable } from './FactTable';
import type { Fact } from './FactTable';

export type PlantDetailsProps = {
  plant: Plant;
};

/** Details tab: what it looks like, where it grows wild, and its names and family. */
export function PlantDetails({ plant }: PlantDetailsProps) {
  const profile = plantProfile(plant);
  const facts: Fact[] = [
    { name: 'Type', icon: 'leaf', value: profile.type },
    { name: 'Size', icon: 'ruler', value: profile.size },
    { name: 'Flowers', icon: 'flower', value: profile.flowers },
    { name: 'Native to', icon: 'globe', value: plant.nativeTo },
    { name: 'Family', icon: 'garden', value: plant.family },
    { name: 'Scientific name', icon: 'document', value: plant.scientificName },
  ];
  if (plant.otherNames.length > 0) {
    facts.push({ name: 'Also called', icon: 'tag', value: plant.otherNames.join(', ') });
  }

  return <FactTable facts={facts} />;
}
