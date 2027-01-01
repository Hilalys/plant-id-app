// @vitest-environment node
import { createClassifier } from './classifier';
import { fixBatchSize } from './fixBatchSize';
import { createIrisModel, parseIrisInfo } from './iris';
import type { ClassifyResponse, Pixels, PlantModel } from './types';
import { decodeJpeg, loadLiteRtInNode, readRepoFile } from '@/test/litert';

/**
 * The real Iris model, run with LiteRT.js on openly licensed photos
 * (credits in docs/CREDITS.md). Slower than the other tests (a few seconds).
 */
const MODEL = 'public/model/iris/';
const PHOTOS = 'src/test/fixtures/photos/';

const info = () =>
  parseIrisInfo(
    JSON.parse(readRepoFile(`${MODEL}model.json`).toString()),
    readRepoFile(`${MODEL}labels.txt`).toString(),
  );

describe('parseIrisInfo', () => {
  it('reads the sizes and turns label slugs into scientific names', () => {
    const { inputSpec, labels } = info();
    expect(inputSpec).toEqual({ sourceSize: 448, loadSize: 366, inputSize: 320 });
    expect(labels).toHaveLength(1569);
    expect(labels).toContain('Monstera deliciosa');
    expect(labels).not.toContain('monstera-deliciosa');
  });

  it('refuses a label list that does not match the model', () => {
    const json = { classes: 3, source_size: 448, load_size: 366, input_size: 320 };
    expect(() => parseIrisInfo(json, 'a\nb\n')).toThrow(/2 lines but the model has 3/);
  });

  it('refuses missing sizes', () => {
    expect(() => parseIrisInfo({ classes: 1 }, 'a')).toThrow(/source_size/);
  });
});

describe('fixBatchSize', () => {
  it('fixes the batch size in every tensor signature, without touching the original', () => {
    const original = new Uint8Array(readRepoFile(`${MODEL}plants.tflite`));
    const before = original.slice();
    const first = fixBatchSize(original);

    expect(first.changed).toBe(122);
    expect(original).toEqual(before);
    expect(first.bytes).not.toEqual(before);
    expect(fixBatchSize(first.bytes).changed).toBe(0);
  });
});

describe('Iris on real photos', () => {
  let classify: (pixels: Pixels) => Promise<ClassifyResponse>;

  beforeAll(async () => {
    await loadLiteRtInNode();
    const model: PlantModel = await createIrisModel(
      new Uint8Array(readRepoFile(`${MODEL}plants.tflite`)),
      info(),
    );
    const classifier = createClassifier({
      loadModel: () => Promise.resolve(model),
      outputsAreProbabilities: true,
    });
    classify = (pixels) =>
      classifier.classify({ type: 'classify', id: 1, model: 'plant', photos: [pixels] });
  }, 30_000);

  it.each([
    ['aloe-vera.jpg', 'Aloe vera'],
    ['epipremnum-aureum.jpg', 'Epipremnum aureum'],
    ['ficus-lyrata.jpg', 'Ficus lyrata'],
    ['monstera-deliciosa.jpg', 'Monstera deliciosa'],
    ['zamioculcas-zamiifolia.jpg', 'Zamioculcas zamiifolia'],
  ])('identifies %s as %s', async (file, species) => {
    const response = await classify(decodeJpeg(`${PHOTOS}${file}`));
    expect(response).toMatchObject({ type: 'result', confident: true });
    if (response.type !== 'result') return;
    expect(response.predictions[0]?.label).toBe(species);
    expect(response.predictions).toHaveLength(3);
  });

  it('is not sure about an unclear photo, but still lists the right plant', async () => {
    const response = await classify(decodeJpeg(`${PHOTOS}epipremnum-aureum-unclear.jpg`));
    expect(response).toMatchObject({ type: 'result', confident: false });
    if (response.type !== 'result') return;
    expect(response.predictions.map((p) => p.label)).toContain('Epipremnum aureum');
  });

  it('is not sure about things that are not plants', async () => {
    const noise = new Uint8ClampedArray(320 * 240 * 4).map((_, i) => (i * 7919) % 256);
    for (const pixels of [
      decodeJpeg(`${PHOTOS}not-a-plant-pie.jpg`),
      { width: 320, height: 240, data: noise },
    ]) {
      expect(await classify(pixels)).toMatchObject({ type: 'result', confident: false });
    }
  });
});
