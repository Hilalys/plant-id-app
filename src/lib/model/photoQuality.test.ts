// @vitest-environment node
import { checkPhotoQuality, measurePhoto } from './photoQuality';
import { centerSquare, resizeSquare } from './preprocess';
import type { Pixels } from './types';
import { decodeJpeg } from '@/test/litert';

/** A test photo as the worker gets it: the center square at 448 px. */
function photo(name: string): Pixels {
  const full = decodeJpeg(`src/test/fixtures/photos/${name}.jpg`);
  return resizeSquare(full, centerSquare(full.width, full.height), 448);
}

/** Box blur of the given radius: a photo taken out of focus. */
function blur({ width, height, data }: Pixels, radius: number): Pixels {
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        let count = 0;
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const yy = Math.min(height - 1, Math.max(0, y + dy));
            const xx = Math.min(width - 1, Math.max(0, x + dx));
            sum += data[(yy * width + xx) * 4 + c] ?? 0;
            count++;
          }
        }
        out[(y * width + x) * 4 + c] = sum / count;
      }
    }
  }
  return { width, height, data: out };
}

/** The same photo with a quarter of the light. */
function dim(pixels: Pixels): Pixels {
  return { ...pixels, data: pixels.data.map((value, i) => (i % 4 === 3 ? value : value / 4)) };
}

const PHOTOS = ['aloe-vera', 'epipremnum-aureum', 'ficus-lyrata', 'zamioculcas-zamiifolia'];

describe('checkPhotoQuality', () => {
  it.each(PHOTOS)('finds nothing wrong with the clear photo %s', (name) => {
    expect(checkPhotoQuality(photo(name))).toEqual({ dark: false, blurry: false });
  });

  it.each(PHOTOS)('calls %s blurry when it is out of focus', (name) => {
    expect(checkPhotoQuality(blur(photo(name), 2))).toEqual({ dark: false, blurry: true });
  });

  it.each(PHOTOS)('calls %s dark, and not also blurry, in poor light', (name) => {
    expect(checkPhotoQuality(dim(photo(name)))).toEqual({ dark: true, blurry: false });
  });

  it('handles images too small to measure edges', () => {
    const tiny = { width: 1, height: 1, data: new Uint8ClampedArray([200, 200, 200, 255]) };
    expect(measurePhoto(tiny)).toEqual({ brightness: 200, sharpness: 0 });
  });
});
