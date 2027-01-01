// @vitest-environment node
import { parseDiseaseLabels, parseLeafLabel } from '@/lib/model/plantVillage';
import { readRepoFile } from '@/test/litert';
import { causeWords, conditionForLabel, DIAGNOSE_CROPS, leafConditions } from '.';

const labels = parseDiseaseLabels(readRepoFile('public/model/plantvillage/labels.txt').toString());

describe('leaf condition data', () => {
  it('has notes for every problem the model knows, and nothing for healthy leaves', () => {
    const sick = labels.filter((label) => !parseLeafLabel(label).healthy);
    expect(leafConditions.map((c) => c.label)).toEqual(sick);
    for (const label of labels.filter((l) => parseLeafLabel(l).healthy)) {
      expect(conditionForLabel(label)).toBeUndefined();
    }
  });

  it('gives every condition its signs, a cause and something to do', () => {
    for (const condition of leafConditions) {
      expect(condition.signs.length).toBeGreaterThan(20);
      expect(condition.steps.length).toBeGreaterThan(0);
      expect(causeWords(condition.cause)).toMatch(/^Caused by/);
    }
  });

  it('names each condition on a crop the model knows', () => {
    const crops = new Set<string>(DIAGNOSE_CROPS);
    for (const condition of leafConditions) {
      expect(crops.has(condition.crop.toLowerCase())).toBe(true);
    }
  });

  it('never talks about eating, and never gives doses', () => {
    for (const condition of leafConditions) {
      const text = [condition.signs, ...condition.steps].join(' ');
      expect(text).not.toMatch(/\b(eat|edible|safe to|dose|ml|spray with)\b/i);
    }
  });
});
