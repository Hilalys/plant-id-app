import { combineQuality, createClassifier } from './classifier';
import { createClassifierClient, WORKER_FAILED_MESSAGE, type MessageTarget } from './client';
import { centerSquare, resizeSquare, toModelInput } from './preprocess';
import { softmax, topK } from './topK';
import type { ClassifyRequest, PlantModel, Pixels, WorkerRequest } from './types';

/** A solid-color RGBA test image. */
function solidImage(width: number, height: number, rgb: [number, number, number]): Pixels {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data.set([...rgb, 255], i);
  }
  return { width, height, data };
}

/**
 * Stand-in for the real model: the greener the image, the surer it is about
 * "Monstera deliciosa"; a gray image gets three equal scores (33% each).
 * Enough to prove the pipeline (pixels → preprocessing → model → ranked
 * results) quickly; iris.test.ts runs the real model on photos.
 */
const fakeModel: PlantModel = {
  inputSpec: { sourceSize: 12, loadSize: 10, inputSize: 8 },
  labels: ['Monstera deliciosa', 'Ficus lyrata', 'Aloe vera'],
  predict: (input) => {
    let red = 0;
    let green = 0;
    let blue = 0;
    for (let i = 0; i < input.length; i += 3) {
      red += input[i] ?? 0;
      green += input[i + 1] ?? 0;
      blue += input[i + 2] ?? 0;
    }
    const pixels = input.length / 3;
    const greenness = (green - (red + blue) / 2) / pixels / 255;
    return Promise.resolve(Float32Array.from([greenness * 10, greenness * 4, 0]));
  },
};

describe('centerSquare', () => {
  it('crops the middle of a landscape photo', () => {
    expect(centerSquare(400, 300)).toEqual({ x: 50, y: 0, size: 300 });
  });

  it('crops the middle of a portrait photo', () => {
    expect(centerSquare(300, 401)).toEqual({ x: 0, y: 50, size: 300 });
  });

  it('rejects an empty image', () => {
    expect(() => centerSquare(0, 10)).toThrow(RangeError);
  });
});

describe('resizeSquare', () => {
  it('averages the pixels each output pixel covers', () => {
    // 2×2 image: black, white / white, black → one gray pixel.
    const data = new Uint8ClampedArray([
      0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 255,
    ]);
    const out = resizeSquare({ width: 2, height: 2, data }, { x: 0, y: 0, size: 2 }, 1);
    expect(Array.from(out.data)).toEqual([128, 128, 128, 255]);
  });

  it('repeats pixels when enlarging', () => {
    const out = resizeSquare(solidImage(1, 1, [10, 20, 30]), { x: 0, y: 0, size: 1 }, 3);
    expect(out).toMatchObject({ width: 3, height: 3 });
    expect(Array.from(out.data.slice(-4))).toEqual([10, 20, 30, 255]);
  });
});

describe('toModelInput', () => {
  const spec = { sourceSize: 6, loadSize: 5, inputSize: 4 };

  it('returns RGB values from 0 to 255 at the model size', () => {
    const input = toModelInput(solidImage(30, 20, [255, 0, 51]), spec);
    expect(input).toHaveLength(4 * 4 * 3);
    expect(Array.from(input.slice(0, 3))).toEqual([255, 0, 51]);
  });

  it('keeps only the centered square', () => {
    // Left third red, middle third green, right third blue.
    const width = 3;
    const data = new Uint8ClampedArray(width * 1 * 4);
    data.set([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255]);
    const input = toModelInput(
      { width, height: 1, data },
      { sourceSize: 1, loadSize: 1, inputSize: 1 },
    );
    expect(Array.from(input)).toEqual([0, 255, 0]);
  });

  it('crops the middle after scaling, like the model was trained', () => {
    // A green square with a 1-pixel red border: the border is cropped away.
    const image = solidImage(6, 6, [0, 255, 0]);
    for (let i = 0; i < 36; i++) {
      const [x, y] = [i % 6, Math.floor(i / 6)];
      if (x === 0 || y === 0 || x === 5 || y === 5) image.data.set([255, 0, 0, 255], i * 4);
    }
    const input = toModelInput(image, { sourceSize: 6, loadSize: 6, inputSize: 4 });
    expect(input.filter((_, i) => i % 3 === 0).every((red) => red === 0)).toBe(true);
  });

  it('rejects pixel data of the wrong length', () => {
    const broken = { width: 2, height: 2, data: new Uint8ClampedArray(4) };
    expect(() => toModelInput(broken, spec)).toThrow(RangeError);
  });

  it('rejects an input size larger than the load size', () => {
    const image = solidImage(4, 4, [0, 0, 0]);
    expect(() => toModelInput(image, { sourceSize: 4, loadSize: 2, inputSize: 3 })).toThrow(
      RangeError,
    );
  });
});

describe('softmax and topK', () => {
  it('turns scores into probabilities that add up to 1', () => {
    const probabilities = softmax([1, 2, 3]);
    const total = Array.from(probabilities).reduce((sum, value) => sum + value, 0);
    expect(total).toBeCloseTo(1, 6);
    expect(probabilities[2]).toBeGreaterThan(probabilities[1] ?? 1);
  });

  it('stays finite for very large scores', () => {
    expect(Array.from(softmax([1000, 1000]))).toEqual([0.5, 0.5]);
  });

  it('returns the best labels first, keeping label order on ties', () => {
    expect(topK([0.2, 0.5, 0.2, 0.1], ['a', 'b', 'c', 'd'], 3)).toEqual([
      { label: 'b', score: 0.5 },
      { label: 'a', score: 0.2 },
      { label: 'c', score: 0.2 },
    ]);
  });

  it('refuses a label list that does not match the model output', () => {
    expect(() => topK([0.5, 0.5], ['only one'], 1)).toThrow(/do not match/);
  });
});

describe('createClassifier', () => {
  const request = (pixels: Pixels, id = 1): ClassifyRequest => ({
    type: 'classify',
    id,
    model: 'plant',
    photos: [pixels],
  });

  it('averages several photos of one plant into one answer', async () => {
    const { classify } = createClassifier({ loadModel: () => Promise.resolve(fakeModel) });
    const green = solidImage(20, 20, [30, 160, 40]);
    const gray = solidImage(20, 20, [120, 120, 120]);
    const one = await classify(request(green));
    const both = await classify({ type: 'classify', id: 2, model: 'plant', photos: [green, gray] });

    expect(both.type).toBe('result');
    if (one.type !== 'result' || both.type !== 'result') return;
    // The gray photo is unsure (a third each), so the average sits between the two.
    const single = one.predictions[0]?.score ?? 0;
    const averaged = both.predictions[0]?.score ?? 0;
    expect(both.predictions[0]?.label).toBe('Monstera deliciosa');
    expect(averaged).toBeCloseTo((single + 1 / 3) / 2, 5);
  });

  it('refuses no photos or more than three', async () => {
    const { classify } = createClassifier({ loadModel: () => Promise.resolve(fakeModel) });
    const photo = solidImage(4, 4, [30, 160, 40]);
    for (const photos of [[], [photo, photo, photo, photo]]) {
      expect(await classify({ type: 'classify', id: 3, model: 'plant', photos })).toMatchObject({
        type: 'error',
        message: expect.stringMatching(/1 to 3 photos/) as unknown,
      });
    }
  });

  it('flags a photo problem when any of the photos has it', () => {
    const clear = { dark: false, blurry: false };
    expect(combineQuality([clear, { dark: true, blurry: false }])).toEqual({
      dark: true,
      blurry: false,
    });
    expect(combineQuality([clear, clear])).toEqual(clear);
  });

  it('identifies a green test image as the leafy plant, sure of it', async () => {
    const { classify } = createClassifier({ loadModel: () => Promise.resolve(fakeModel) });
    const response = await classify(request(solidImage(64, 48, [30, 160, 40])));

    expect(response).toMatchObject({ type: 'result', confident: true });
    if (response.type !== 'result') return;
    expect(response.predictions.map((p) => p.label)).toEqual([
      'Monstera deliciosa',
      'Ficus lyrata',
      'Aloe vera',
    ]);
  });

  it('is not sure when even the best guess is below the threshold', async () => {
    const { classify } = createClassifier({ loadModel: () => Promise.resolve(fakeModel) });
    const response = await classify(request(solidImage(16, 16, [120, 120, 120])));
    expect(response).toMatchObject({ type: 'result', confident: false });
  });

  it('uses a custom threshold', async () => {
    const { classify } = createClassifier({
      loadModel: () => Promise.resolve(fakeModel),
      minConfidence: 0.3,
    });
    const response = await classify(request(solidImage(16, 16, [120, 120, 120])));
    expect(response).toMatchObject({ type: 'result', confident: true });
  });

  it('returns no predictions when asked for a negative number', async () => {
    const { classify } = createClassifier({ loadModel: () => Promise.resolve(fakeModel) });
    const response = await classify({ ...request(solidImage(8, 8, [30, 160, 40])), topK: -1 });
    expect(response).toMatchObject({ type: 'result', predictions: [], confident: true });
  });

  it('loads the model once and retries after a failed load', async () => {
    const loadModel = vi
      .fn<(onProgress: (progress: number) => void) => Promise<PlantModel>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(fakeModel);
    const { classify } = createClassifier({ loadModel });
    const image = solidImage(8, 8, [30, 160, 40]);

    expect(await classify(request(image, 1))).toEqual({ type: 'error', id: 1, message: 'offline' });
    expect((await classify(request(image, 2))).type).toBe('result');
    expect((await classify(request(image, 3))).type).toBe('result');
    expect(loadModel).toHaveBeenCalledTimes(2);
  });

  it('reports loading progress, then ready, and loads only once when preloaded', async () => {
    const onStatus = vi.fn();
    const loadModel = vi.fn((onProgress: (progress: number) => void) => {
      onProgress(0.5);
      return Promise.resolve(fakeModel);
    });
    const classifier = createClassifier({ loadModel, onStatus });

    await classifier.preload();
    const response = await classifier.classify(request(solidImage(8, 8, [30, 160, 40])));

    expect(onStatus.mock.calls.map(([status]: unknown[]) => status)).toEqual([
      { state: 'loading', progress: null },
      { state: 'loading', progress: 0.5 },
      { state: 'ready' },
    ]);
    expect(loadModel).toHaveBeenCalledTimes(1);
    // A flat test image has no edges at all: it counts as blurry.
    expect(response).toMatchObject({ type: 'result', quality: { dark: false, blurry: true } });
  });

  it('reports a failed preload without throwing, so the next scan can retry', async () => {
    const onStatus = vi.fn();
    const classifier = createClassifier({
      loadModel: () => Promise.reject(new Error('offline')),
      onStatus,
    });
    await expect(classifier.preload()).resolves.toBeUndefined();
    expect(onStatus).toHaveBeenLastCalledWith({ state: 'failed' });
  });
});

describe('createClassifierClient', () => {
  it('sends a photo through a message channel and gets the matching answer back', async () => {
    const channel = new MessageChannel();
    const { classify } = createClassifier({ loadModel: () => Promise.resolve(fakeModel) });
    // port1 plays the worker, port2 the app. Status messages carry no id and are skipped.
    channel.port1.onmessage = (event: MessageEvent<ClassifyRequest>) => {
      channel.port1.postMessage({ type: 'status', model: 'plant', status: { state: 'ready' } });
      void classify(event.data).then((response) => channel.port1.postMessage(response));
    };
    const client = createClassifierClient(channel.port2 as unknown as MessageTarget);
    channel.port2.start();

    const [green, gray] = await Promise.all([
      client('plant', [solidImage(20, 20, [30, 160, 40])], 1),
      client('plant', [solidImage(20, 20, [120, 120, 120])]),
    ]);

    expect(green).toMatchObject({ type: 'result', id: 1, confident: true });
    if (green.type === 'result') expect(green.predictions).toHaveLength(1);
    expect(gray).toMatchObject({ type: 'result', id: 2, confident: false });

    channel.port1.close();
    channel.port2.close();
  });

  it('ends the scan with an error if the worker crashes, and stops listening', async () => {
    const target = new EventTarget();
    const posted: WorkerRequest[] = [];
    const fakeWorker: MessageTarget = {
      postMessage: (message) => posted.push(message),
      addEventListener: (type, listener) => target.addEventListener(type, listener),
      removeEventListener: (type, listener) => target.removeEventListener(type, listener),
    };
    const removeSpy = vi.spyOn(target, 'removeEventListener');

    const pending = createClassifierClient(fakeWorker)('plant', [solidImage(4, 4, [30, 160, 40])]);
    target.dispatchEvent(new Event('error'));

    expect(await pending).toEqual({ type: 'error', id: 1, message: WORKER_FAILED_MESSAGE });
    expect(posted).toHaveLength(1);
    expect(removeSpy).toHaveBeenCalledTimes(3);
  });
});
