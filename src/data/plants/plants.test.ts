// @vitest-environment node
import { parseIrisInfo } from '@/lib/model/iris';
import { existsSync } from 'node:fs';
import { readRepoFile } from '@/test/litert';
import {
  getPlant,
  isWarning,
  petToxicityLabel,
  peopleToxicityLabel,
  plantForModelName,
  plantPhoto,
  plantProfile,
  plants,
  temperatureLabel,
  waterInShort,
} from '.';
import { careGroups } from './careGroups';
import { plantPhotos } from './photos';
import { profiles } from './profiles';
import { pests, propagation } from './propagationAndPests';

const modelLabels = new Set(
  parseIrisInfo(
    JSON.parse(readRepoFile('public/model/iris/model.json').toString()),
    readRepoFile('public/model/iris/labels.txt').toString(),
  ).labels,
);

/** Every piece of text in an entry, for the wording checks. */
function allText(plant: (typeof plants)[number]): string[] {
  return [
    plant.commonName,
    ...plant.otherNames,
    plant.summary,
    plant.nativeTo,
    plant.difficulty.text,
    plant.light.text,
    plant.water.text,
    plant.humidity.text,
    plant.toxicity.pets.text,
    plant.toxicity.people.text,
    ...profileText(plant),
  ];
}

function profileText(plant: (typeof plants)[number]): string[] {
  const { type, size, flowers, fact } = plantProfile(plant);
  return [type, size, flowers, fact, waterInShort(plant)];
}

describe('plant data', () => {
  it('has 168 plants, each with a unique id', () => {
    expect(plants).toHaveLength(168);
    expect(new Set(plants.map((plant) => plant.id)).size).toBe(plants.length);
  });

  it('uses ids that are the model label of the scientific name', () => {
    for (const plant of plants) {
      // Hybrids: the model writes "Citrus × limon", the address says citrus-x-limon.
      expect(plant.id).toBe(
        plant.scientificName.toLowerCase().replace(/×/g, 'x').replace(/ /g, '-'),
      );
      expect(plant.modelNames).toContain(plant.scientificName);
    }
  });

  it('only lists names the plant model can return', () => {
    for (const plant of plants) {
      for (const name of plant.modelNames) {
        expect(modelLabels.has(name), `${name} is not a model label`).toBe(true);
      }
    }
  });

  it('never sends two model names to different plants', () => {
    const names = plants.flatMap((plant) => plant.modelNames);
    expect(new Set(names).size).toBe(names.length);
  });

  it('fills every text field with a short sentence or two', () => {
    for (const plant of plants) {
      for (const text of allText(plant)) {
        expect(text.trim(), plant.id).not.toBe('');
      }
      expect(plant.summary.length, plant.id).toBeLessThanOrEqual(240);
    }
  });

  it('never calls a plant safe, edible or harmless', () => {
    for (const plant of plants) {
      for (const text of allText(plant)) {
        expect(text, plant.id).not.toMatch(
          /\b(safe|safely|edible|eat|eating|harmless|non-?toxic|pet[- ]friendly|medicin\w*|cure)\b/i,
        );
      }
    }
  });

  it('tells people what to do when a toxic plant is chewed or swallowed', () => {
    for (const plant of plants) {
      const { pets, people } = plant.toxicity;
      if (isWarning(pets.level)) expect(pets.text, plant.id).toMatch(/vet/);
      if (people.level === 'toxic' || people.level === 'severe') {
        expect(people.text, plant.id).toMatch(/medical help|poison center|emergency/);
      }
    }
  });

  it('marks oleander as highly toxic to people and pets', () => {
    const oleander = getPlant('nerium-oleander');
    expect(oleander?.toxicity.pets.level).toBe('severe');
    expect(oleander?.toxicity.people.level).toBe('severe');
  });
});

describe('quick facts', () => {
  it('belong to every plant, and to nothing else', () => {
    expect(Object.keys(profiles).sort()).toEqual(plants.map((plant) => plant.id).sort());
  });

  it('are short enough to read at a glance', () => {
    for (const plant of plants) {
      const { type, size, flowers, fact } = plantProfile(plant);
      for (const text of [type, size, flowers]) {
        expect(text.length, `${plant.id}: ${text}`).toBeLessThanOrEqual(60);
      }
      expect(waterInShort(plant).length, plant.id).toBeLessThanOrEqual(100);
      expect(fact.length, plant.id).toBeLessThanOrEqual(150);
    }
  });

  it('give each plant a way to make new ones, and a sensible temperature', () => {
    for (const plant of plants) {
      const { propagation: ways, temperature } = plantProfile(plant);
      expect(ways, plant.id).not.toHaveLength(0);
      if ('hardyTo' in temperature) expect(temperature.hardyTo, plant.id).toBeLessThanOrEqual(0);
      else expect(temperature[0], plant.id).toBeLessThan(temperature[1]);
    }
  });

  it('never call a plant safe, edible or harmless in the shared care notes either', () => {
    const shared = JSON.stringify([careGroups, propagation, pests]);
    expect(shared).not.toMatch(
      /\b(safe|safely|edible|eat|eating|harmless|non-?toxic|pet[- ]friendly|medicin\w*|cure)\b/i,
    );
  });

  it('write temperatures with a real minus sign', () => {
    expect(temperatureLabel([18, 27])).toBe('18–27 °C');
    expect(temperatureLabel({ hardyTo: -15 })).toBe('Hardy to −15 °C');
  });
});

describe('finding plants', () => {
  it('finds a plant by its address id', () => {
    expect(getPlant('monstera-deliciosa')?.commonName).toBe('Monstera');
    expect(getPlant('not-a-plant')).toBeUndefined();
  });

  it('finds a plant by any name the model returns, ignoring case and spaces', () => {
    expect(plantForModelName('Epipremnum aureum')?.id).toBe('epipremnum-aureum');
    expect(plantForModelName(' schefflera arboricola ')?.id).toBe('heptapleurum-arboricola');
    expect(plantForModelName('Abies alba')).toBeUndefined();
  });
});

describe('toxicity labels', () => {
  it('follow the safety rule: no "safe", and only none-known is not a warning', () => {
    expect(petToxicityLabel['none-known']).toBe('No known toxicity to pets');
    for (const label of [
      ...Object.values(petToxicityLabel),
      ...Object.values(peopleToxicityLabel),
    ]) {
      expect(label).not.toMatch(/safe/i);
    }
    expect(isWarning('none-known')).toBe(false);
    expect(isWarning('mild')).toBe(true);
    expect(isWarning('severe')).toBe(true);
  });
});

describe('plant photos', () => {
  const credits = readRepoFile('docs/CREDITS.md').toString();

  it('gives every plant an openly licensed photo that ships with the app', () => {
    for (const plant of plants) {
      const photo = plantPhoto(plant);
      expect(photo, plant.id).toBeDefined();
      expect(photo?.src.endsWith(`plants/${plant.id}.jpg`)).toBe(true);
      expect(existsSync(`public/plants/${plant.id}.jpg`), plant.id).toBe(true);
      expect(['CC BY 4.0', 'CC0']).toContain(photo?.license);
    }
    expect(Object.keys(plantPhotos).sort()).toEqual(plants.map((plant) => plant.id).sort());
  });

  it('credits every photo in docs/CREDITS.md', () => {
    for (const [id, photo] of Object.entries(plantPhotos)) {
      expect(credits, id).toMatch(
        new RegExp(`\\| \`${id}\\.jpg\` +\\| \\[${photo.observation}\\]`),
      );
    }
  });

  it('builds a short credit line and a source link', () => {
    const monstera = getPlant('monstera-deliciosa');
    const photo = monstera && plantPhoto(monstera);
    expect(photo?.credit).toMatch(/^Photo: .+, (CC BY 4\.0|CC0)$/);
    expect(photo?.sourceUrl).toMatch(/^https:\/\/www\.inaturalist\.org\/observations\/\d+$/);
  });
});
