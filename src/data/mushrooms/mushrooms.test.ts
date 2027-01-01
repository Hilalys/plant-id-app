// @vitest-environment node
import { existsSync } from 'node:fs';
import { parseFungiLabels } from '@/lib/model/fungi';
import { readRepoFile } from '@/test/litert';
import {
  commonDeadlyMushrooms,
  dangerLabel,
  getMushroom,
  lookAlikesOf,
  mushroomChips,
  mushroomForLabel,
  mushroomName,
  mushroomPhoto,
  mushrooms,
} from '.';

const modelLabels = new Set(
  parseFungiLabels(readRepoFile('public/model/fungi/labels.txt').toString()),
);

const allText = (m: (typeof mushrooms)[number]) =>
  [m.commonName, m.summary, m.habitat, m.dangerText, m.season, m.place, m.toxin ?? ''].join(' ');

describe('mushroom data', () => {
  it('has unique ids that match the scientific name', () => {
    expect(new Set(mushrooms.map((m) => m.id)).size).toBe(mushrooms.length);
    for (const m of mushrooms) {
      expect(m.id).toBe(m.scientificName.toLowerCase().replace(/\s+/g, '-'));
    }
  });

  it('opens entries from labels the model really has; the rest are look-alikes', () => {
    for (const m of mushrooms) {
      if (m.modelLabel) {
        expect(modelLabels.has(m.modelLabel), m.modelLabel).toBe(true);
        expect(m.modelLabel.startsWith(m.scientificName)).toBe(true);
        expect(mushroomForLabel(m.modelLabel)).toBe(m);
      } else {
        expect(
          mushrooms.some((other) => other.lookAlikes.includes(m.id)),
          m.id,
        ).toBe(true);
      }
    }
  });

  it('names the toxin of every dangerous mushroom and only those', () => {
    for (const m of mushrooms) {
      expect(Boolean(m.toxin), m.id).toBe(m.danger !== 'not-listed');
      if (m.danger === 'not-listed') expect(m.onset).toBeUndefined();
    }
    const ivory = getMushroom('clitocybe-dealbata');
    expect(ivory && mushroomChips(ivory)).toEqual([
      'Summer – autumn',
      'Muscarine',
      'Grassy areas',
      'Fast symptoms',
    ]);
  });

  it('never says anything about eating', () => {
    for (const m of mushrooms) {
      expect(allText(m), m.id).not.toMatch(
        /\b(edible|eat|eaten|eating|tasty|delicious|cook|cooked|recipe|choice|prized|forag)/i,
      );
      expect(allText(m), m.id).not.toMatch(/\bsafe\b|harmless/i);
    }
  });

  it('explains the danger of every dangerous mushroom, and only those', () => {
    for (const m of mushrooms) {
      if (m.danger === 'not-listed') expect(m.dangerText).toBe('');
      else expect(m.dangerText).toMatch(/^(Deadly|Poisonous)/);
    }
  });

  it('lists look-alikes that exist, all dangerous for a mushroom that is not', () => {
    for (const m of mushrooms) {
      expect(m.lookAlikes.length, m.id).toBeGreaterThan(0);
      expect(lookAlikesOf(m)).toHaveLength(m.lookAlikes.length);
      expect(m.lookAlikes).not.toContain(m.id);
      // Shown under "Dangerous look-alikes", so every one must be.
      if (m.danger === 'not-listed') {
        expect(
          lookAlikesOf(m).every((other) => other.danger !== 'not-listed'),
          m.id,
        ).toBe(true);
      }
    }
  });

  it('puts the dangerous look-alikes first', () => {
    const meadow = getMushroom('agaricus-campestris');
    expect(meadow && lookAlikesOf(meadow).map((m) => m.danger)).toEqual([
      'deadly',
      'deadly',
      'poisonous',
      'poisonous',
    ]);
  });

  it('has a credited photo on disk for every mushroom', () => {
    for (const m of mushrooms) {
      const photo = mushroomPhoto(m);
      expect(photo, m.id).toBeDefined();
      expect(existsSync(`public/mushrooms/${m.id}.jpg`), m.id).toBe(true);
      expect(photo?.credit).toMatch(/^Photo: .+, (CC BY 4\.0|CC0)$/);
    }
  });

  it('names labels we have no entry for from the model', () => {
    expect(mushroomName('Morchella americana (white morel)').name).toBe('White morel');
    expect(mushroomName('Trametes versicolor (turkey-tail)')).toEqual({
      name: 'Turkey-tail',
      scientificName: 'Trametes versicolor',
      mushroom: undefined,
    });
  });

  it('never labels a mushroom as safe', () => {
    expect(dangerLabel['not-listed']).toBeUndefined();
    expect(commonDeadlyMushrooms().map((m) => m.danger)).toEqual(['deadly', 'deadly']);
  });
});
