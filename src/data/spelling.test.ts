import { blogPosts, samplePosts } from './hub';
import { leafConditions } from './leafConditions';
import { mushrooms } from './mushrooms';
import { plants, plantProfile } from './plants';

/** American spelling, like the calculator's "liter". Ids and model labels don't count. */
const BRITISH =
  /\b(colou\w*|grey\w*|mould\w*|centre\w*|favou\w*|fertilis\w*|recognis\w*|sulphur\w*)\b/i;
const NOT_SHOWN = new Set(['id', 'cause', 'label', 'modelLabel']);

function shownTexts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(shownTexts);
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, part]) =>
    NOT_SHOWN.has(key) ? [] : shownTexts(part),
  );
}

describe('spelling', () => {
  it.each([
    ['plants', plants],
    ['quick facts', plants.map(plantProfile)],
    ['mushrooms', mushrooms],
    ['leaf problems', leafConditions],
    ['blog posts', blogPosts],
    ['Hub posts', samplePosts],
  ])('is American in %s', (_name, content) => {
    expect(shownTexts(content).filter((text) => BRITISH.test(text))).toEqual([]);
  });
});
