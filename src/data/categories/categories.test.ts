// @vitest-environment node
import { existsSync } from 'node:fs';
import { leafConditions } from '@/data/leafConditions';
import { mushrooms } from '@/data/mushrooms';
import { plants } from '@/data/plants';
import {
  categories,
  categoryCover,
  categoryEntries,
  EAT_WARNING,
  entryCount,
  getCategory,
} from '.';

function must(id: string) {
  const category = getCategory(id);
  if (!category) throw new Error(`No category ${id}`);
  return category;
}

describe('categories', () => {
  it("are Figma's eleven, in Hilal's order", () => {
    expect(categories.map((c) => c.name)).toEqual([
      'Cacti & Succulents',
      'Diseases',
      'Edible Plants',
      'Ferns',
      'Flowering Plants',
      'Groundcover',
      'Herbs',
      'Mushrooms',
      'Shrubs',
      'Trees',
      'Vegetables & Fruits',
    ]);
    expect(new Set(categories.map((c) => c.id)).size).toBe(categories.length);
  });

  it("has Hilal's cover for each, shipped with the app", () => {
    for (const category of categories) {
      expect(categoryCover(category)).toMatch(
        new RegExp(`images/categories/${category.id}\\.webp$`),
      );
      expect(existsSync(`public/images/categories/${category.id}.webp`), category.id).toBe(true);
    }
  });

  it('only lists plants we have, each once per category', () => {
    const ids = new Set(plants.map((plant) => plant.id));
    for (const category of categories) {
      if (category.kind === 'plants') {
        expect(
          category.plantIds.filter((id) => !ids.has(id)),
          category.id,
        ).toEqual([]);
        expect(new Set(category.plantIds).size, category.id).toBe(category.plantIds.length);
      }
    }
  });

  it('has at least 20 in every category', () => {
    for (const category of categories) {
      expect(categoryEntries(category).length, category.id).toBeGreaterThanOrEqual(20);
    }
  });

  it('has a picture, shipped with the app, for every row of every category', () => {
    const missing = categories.flatMap((category) =>
      categoryEntries(category)
        .filter(({ imageSrc }) => !imageSrc || !existsSync(`public${imageSrc}`))
        .map((row) => `${category.id}: ${row.title}`),
    );
    expect(missing).toEqual([]);
  });

  it('keeps Edible Plants to kitchen herbs and crops, with lavender in Herbs only', () => {
    const edible = new Set(categoryEntries(must('edible-plants')).map((row) => row.key));
    const herbs = categoryEntries(must('herbs')).map((row) => row.key);
    const crops = categoryEntries(must('vegetables-and-fruits')).map((row) => row.key);
    expect(edible.has('lavandula-angustifolia')).toBe(false);
    expect([...edible].sort()).toEqual(
      [...herbs.filter((id) => id !== 'lavandula-angustifolia'), ...crops].sort(),
    );
  });

  it('lists every leaf problem the Diagnose model knows under Diseases, each opening its page', () => {
    const diseases = categoryEntries(must('diseases'));
    expect(diseases).toHaveLength(leafConditions.length);
    expect(diseases.map((d) => d.title)).toEqual(
      expect.arrayContaining(['Early blight on tomato', 'Apple scab', 'Cedar apple rust']),
    );
    expect(diseases.every((d) => d.to?.startsWith('/diagnoses/'))).toBe(true);
  });

  it('lists only mushrooms the mushroom model knows, with their danger', () => {
    const rows = categoryEntries(must('mushrooms'));
    const known = mushrooms.filter((m) => m.modelLabel !== undefined);
    expect(rows.map((r) => r.key).sort()).toEqual(known.map((m) => m.id).sort());
    expect(rows.find((r) => r.key === 'clitocybe-dealbata')).toBeUndefined();
    expect(rows.find((r) => r.key === 'amanita-phalloides')?.subtitle).toBe(
      'Amanita phalloides · Deadly poisonous',
    );
    expect(rows.every((r) => r.to === `/mushrooms/${r.key}`)).toBe(true);
  });

  it('warns on every food-sounding category, and nowhere says safe to eat', () => {
    expect(categories.filter((c) => c.eatWarning).map((c) => c.id)).toEqual([
      'edible-plants',
      'mushrooms',
      'vegetables-and-fruits',
    ]);
    expect(EAT_WARNING).toBe('Never eat a plant or mushroom based on this app.');
    for (const category of categories) {
      expect(category.description, category.id).not.toMatch(
        /\b(safe|edible|eat|eating|tasty|delicious|harmless)\b/i,
      );
    }
  });

  it('sorts rows A to Z and counts them in the right words', () => {
    for (const category of categories) {
      const titles = categoryEntries(category).map((entry) => entry.title);
      expect(titles, category.id).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
    }
    expect(entryCount(must('ferns'), 20)).toBe('20 plants');
    expect(entryCount(must('mushrooms'), 1)).toBe('1 mushroom');
    expect(entryCount(must('diseases'), 26)).toBe('26 leaf problems');
  });

  it('finds a category by its address', () => {
    expect(getCategory('trees')?.name).toBe('Trees');
    expect(getCategory('nope')).toBeUndefined();
  });
});
