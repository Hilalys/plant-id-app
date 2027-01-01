import { causeWords, conditionId, conditionTitle, leafConditions } from '@/data/leafConditions';
import { dangerLabel, mushroomPhoto, mushrooms } from '@/data/mushrooms';
import { plantPhoto, plants } from '@/data/plants';
import { figmaImage, leafProblemPhoto } from '@/lib/images';
import type { Category } from './categories';

/** One row on a category screen, whatever it lists. */
export interface CategoryEntry {
  readonly key: string;
  readonly title: string;
  readonly subtitle: string;
  /** Where the row opens. */
  readonly to?: string | undefined;
  readonly imageSrc?: string | undefined;
}

const byTitle = (a: CategoryEntry, b: CategoryEntry) => a.title.localeCompare(b.title);

/** A category's rows, A to Z. */
export function categoryEntries(category: Category): CategoryEntry[] {
  switch (category.kind) {
    case 'plants': {
      const ids = new Set(category.plantIds);
      return plants
        .filter((plant) => ids.has(plant.id))
        .map((plant) => ({
          key: plant.id,
          title: plant.commonName,
          subtitle: plant.scientificName,
          to: `/plants/${plant.id}`,
          imageSrc: plantPhoto(plant)?.src,
        }))
        .sort(byTitle);
    }
    case 'diseases':
      return leafConditions
        .map((condition) => ({
          key: condition.label,
          title: conditionTitle(condition),
          subtitle: causeWords(condition.cause),
          to: `/diagnoses/${conditionId(condition)}`,
          imageSrc: leafProblemPhoto(conditionId(condition)),
        }))
        .sort(byTitle);
    case 'mushrooms':
      // Only what the model can name; look-alikes it doesn't know stay on their pages.
      return mushrooms
        .filter((mushroom) => mushroom.modelLabel !== undefined)
        .map((mushroom) => {
          const danger = dangerLabel[mushroom.danger];
          return {
            key: mushroom.id,
            title: mushroom.commonName,
            subtitle: danger ? `${mushroom.scientificName} · ${danger}` : mushroom.scientificName,
            to: `/mushrooms/${mushroom.id}`,
            imageSrc: mushroomPhoto(mushroom)?.src,
          };
        })
        .sort(byTitle);
  }
}

const nouns: Record<Category['kind'], [string, string]> = {
  plants: ['plant', 'plants'],
  diseases: ['leaf problem', 'leaf problems'],
  mushrooms: ['mushroom', 'mushrooms'],
};

/** "6 plants", "1 mushroom", "26 leaf problems". */
export function entryCount(category: Category, count: number): string {
  const [one, many] = nouns[category.kind];
  return `${count} ${count === 1 ? one : many}`;
}

/** Hilal's cover for the category. */
export function categoryCover(category: Category): string {
  return figmaImage(`categories/${category.id}`);
}
