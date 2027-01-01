import type { Pixels } from './types';

/** What may have made a photo hard to identify. Hints, never a verdict. */
export interface PhotoQuality {
  /** Most of the photo is very dark. */
  readonly dark: boolean;
  /** Edges are soft everywhere: out of focus or moved. */
  readonly blurry: boolean;
}

/** Average brightness (0–255) below which a photo counts as dark. */
export const DARK_BELOW = 50;

/**
 * Edge strength below which a photo counts as blurry: the variance of the
 * Laplacian of the brightness, measured on the 448 px square the worker gets.
 * The seven test photos score 325 to 2,100; the same photos with a slight
 * blur (5 px box) score 10 to 45. Normal photos average 99 to 143 brightness.
 */
export const BLURRY_BELOW = 100;

/** Perceived brightness of one RGBA pixel (Rec. 601 weights). */
function luma(data: Uint8ClampedArray, index: number): number {
  return (
    0.299 * (data[index] ?? 0) + 0.587 * (data[index + 1] ?? 0) + 0.114 * (data[index + 2] ?? 0)
  );
}

/** Mean brightness and Laplacian variance of a photo. Exported for tests. */
export function measurePhoto({ width, height, data }: Pixels) {
  const gray = new Float32Array(width * height);
  let total = 0;
  for (let i = 0; i < gray.length; i++) {
    const value = luma(data, i * 4);
    gray[i] = value;
    total += value;
  }

  let sum = 0;
  let sumSquares = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const laplacian =
        (gray[i - 1] ?? 0) +
        (gray[i + 1] ?? 0) +
        (gray[i - width] ?? 0) +
        (gray[i + width] ?? 0) -
        4 * (gray[i] ?? 0);
      sum += laplacian;
      sumSquares += laplacian * laplacian;
      count++;
    }
  }

  const brightness = gray.length > 0 ? total / gray.length : 0;
  const mean = count > 0 ? sum / count : 0;
  const sharpness = count > 0 ? sumSquares / count - mean * mean : 0;
  return { brightness, sharpness };
}

/**
 * Cheap checks for the two most common reasons a scan fails, so the result
 * can say what to change instead of only "try again". A dark photo also
 * looks soft, so it isn't called blurry as well: light is the first fix.
 */
export function checkPhotoQuality(pixels: Pixels): PhotoQuality {
  const { brightness, sharpness } = measurePhoto(pixels);
  const dark = brightness < DARK_BELOW;
  return { dark, blurry: !dark && sharpness < BLURRY_BELOW };
}
