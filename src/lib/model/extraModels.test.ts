// @vitest-environment node
import { createClassifier } from './classifier';
import { createFungiModel, FUNGI_CLASSES, parseFungiLabels, splitFungusLabel } from './fungi';
import {
  createDiseaseModel,
  DISEASE_CLASSES,
  parseDiseaseLabels,
  parseLeafLabel,
} from './plantVillage';
import type { PlantModel } from './types';
import { decodeJpeg, loadLiteRtInNode, readRepoFile } from '@/test/litert';

/**
 * The mushroom and leaf-disease models, run with LiteRT.js. Accuracy on real
 * photos is measured outside the test suite; these tests
 * prove the files load, read photos the way their cards say, and return
 * probabilities for every label.
 */
const PHOTO = 'src/test/fixtures/photos/monstera-deliciosa.jpg';

describe('fungi labels', () => {
  it('splits "Latin (Common)" into its two names', () => {
    expect(splitFungusLabel('Amanita phalloides (Deathcap)')).toEqual({
      scientific: 'Amanita phalloides',
      common: 'Deathcap',
    });
    expect(splitFungusLabel("Omphalotus illudens (Jack O'Lantern Mushroom)").common).toBe(
      "Jack O'Lantern Mushroom",
    );
    expect(splitFungusLabel('Fungus sp.')).toEqual({ scientific: 'Fungus sp.', common: '' });
  });

  it('reads all 341 classes and includes the deadly look-alikes', () => {
    const labels = parseFungiLabels(readRepoFile('public/model/fungi/labels.txt').toString());
    expect(labels).toHaveLength(FUNGI_CLASSES);
    const names = labels.map((label) => splitFungusLabel(label).scientific);
    expect(names).toEqual(
      expect.arrayContaining([
        'Amanita phalloides',
        'Galerina marginata',
        'Gyromitra esculenta',
        'Chlorophyllum molybdites',
      ]),
    );
  });

  it('refuses a label list that does not match the model', () => {
    expect(() => parseFungiLabels('a\nb\n')).toThrow(/2 lines/);
  });
});

describe('PlantVillage labels', () => {
  it('splits crop and condition, and spots healthy leaves', () => {
    expect(parseLeafLabel('Tomato___Early_blight')).toMatchObject({
      crop: 'Tomato',
      condition: 'Early blight',
      healthy: false,
    });
    expect(parseLeafLabel('Pepper,_bell___healthy')).toMatchObject({
      crop: 'Pepper, bell',
      condition: 'Healthy',
      healthy: true,
    });
    expect(parseLeafLabel('Corn_(maize)___Common_rust_')).toMatchObject({
      crop: 'Corn (maize)',
      condition: 'Common rust',
    });
  });

  it('reads all 38 classes', () => {
    const labels = parseDiseaseLabels(
      readRepoFile('public/model/plantvillage/labels.txt').toString(),
    );
    expect(labels).toHaveLength(DISEASE_CLASSES);
    expect(labels.filter((label) => parseLeafLabel(label).healthy)).toHaveLength(12);
  });
});

describe('the real models', () => {
  let fungi: PlantModel;
  let disease: PlantModel;

  beforeAll(async () => {
    await loadLiteRtInNode();
    fungi = await createFungiModel(
      new Uint8Array(readRepoFile('public/model/fungi/fungi_int8.tflite')),
      readRepoFile('public/model/fungi/labels.txt').toString(),
    );
    disease = await createDiseaseModel(
      new Uint8Array(readRepoFile('public/model/plantvillage/plantvillage.tflite')),
      readRepoFile('public/model/plantvillage/labels.txt').toString(),
    );
  }, 60_000);

  it.each([
    ['mushroom', () => fungi, FUNGI_CLASSES, 0.2],
    ['leaf disease', () => disease, DISEASE_CLASSES, 0.001],
  ] as const)(
    'the %s model returns a probability for every label',
    async (_name, model, classes, tolerance) => {
      const classifier = createClassifier({
        loadModel: () => Promise.resolve(model()),
        outputsAreProbabilities: true,
      });
      const response = await classifier.classify({
        type: 'classify',
        id: 1,
        model: 'plant',
        photos: [decodeJpeg(PHOTO)],
        topK: classes,
      });
      expect(response.type).toBe('result');
      if (response.type !== 'result') return;
      expect(response.predictions).toHaveLength(classes);
      const total = response.predictions.reduce((sum, p) => sum + p.score, 0);
      // The fungi model's outputs are bytes in 1/256 steps: hundreds of tiny scores round
      // down to 0, so they add up to a little under 1 (0.86 for this photo in LiteRT for Python too).
      expect(Math.abs(total - 1)).toBeLessThan(tolerance);
    },
    30_000,
  );
});
