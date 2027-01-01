import type { InputSpec, Pixels } from './types';

export interface CropRect {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

/**
 * The largest centered square inside the image. Photos come in any shape
 * (Postel's law), but the model needs a square; cropping keeps the plant's
 * proportions instead of squashing it.
 */
export function centerSquare(width: number, height: number): CropRect {
  if (width <= 0 || height <= 0) {
    throw new RangeError(`Image size must be positive, got ${width}×${height}.`);
  }
  const size = Math.min(width, height);
  return {
    x: Math.floor((width - size) / 2),
    y: Math.floor((height - size) / 2),
    size,
  };
}

function checkPixels(pixels: Pixels) {
  if (pixels.data.length !== pixels.width * pixels.height * 4) {
    throw new RangeError('Pixel data does not match width × height × 4 (RGBA).');
  }
}

function checkSize(size: number, name: string) {
  if (!Number.isInteger(size) || size <= 0) {
    throw new RangeError(`${name} must be a positive integer, got ${size}.`);
  }
}

/**
 * Scales the square `crop` of an image to `size`×`size`. Each output pixel is
 * the average of the source pixels it covers, so large photos shrink smoothly
 * instead of shimmering; when enlarging, the nearest source pixel is used.
 */
export function resizeSquare(pixels: Pixels, crop: CropRect, size: number): Pixels {
  checkPixels(pixels);
  checkSize(size, 'Output size');
  const scale = crop.size / size;
  const data = new Uint8ClampedArray(size * size * 4);

  for (let row = 0; row < size; row++) {
    const top = Math.floor(row * scale);
    const bottom = Math.max(top + 1, Math.floor((row + 1) * scale));
    for (let col = 0; col < size; col++) {
      const left = Math.floor(col * scale);
      const right = Math.max(left + 1, Math.floor((col + 1) * scale));
      const sums = [0, 0, 0, 0];
      for (let y = top; y < bottom; y++) {
        const rowStart = ((crop.y + y) * pixels.width + crop.x) * 4;
        for (let x = left; x < right; x++) {
          const from = rowStart + x * 4;
          for (let channel = 0; channel < 4; channel++) {
            sums[channel] = (sums[channel] ?? 0) + (pixels.data[from + channel] ?? 0);
          }
        }
      }
      const count = (bottom - top) * (right - left);
      const to = (row * size + col) * 4;
      for (let channel = 0; channel < 4; channel++) {
        data[to + channel] = (sums[channel] ?? 0) / count;
      }
    }
  }
  return { width: size, height: size, data };
}

/**
 * Prepares a photo the way the model was trained: center square, scale to
 * `sourceSize`, then to `loadSize`, then keep the middle `inputSize` square.
 * Returns RGB values from 0 to 255 in row-major order (height, width,
 * channel); the model normalizes them itself.
 */
export function toModelInput(pixels: Pixels, spec: InputSpec): Float32Array {
  checkSize(spec.inputSize, 'Input size');
  if (spec.inputSize > spec.loadSize) {
    throw new RangeError('The input size cannot be larger than the load size.');
  }
  const source = resizeSquare(pixels, centerSquare(pixels.width, pixels.height), spec.sourceSize);
  const loaded = resizeSquare(source, { x: 0, y: 0, size: spec.sourceSize }, spec.loadSize);

  const offset = Math.floor((spec.loadSize - spec.inputSize) / 2);
  const out = new Float32Array(spec.inputSize * spec.inputSize * 3);
  for (let row = 0; row < spec.inputSize; row++) {
    for (let col = 0; col < spec.inputSize; col++) {
      const from = ((row + offset) * spec.loadSize + col + offset) * 4;
      const to = (row * spec.inputSize + col) * 3;
      out[to] = loaded.data[from] ?? 0;
      out[to + 1] = loaded.data[from + 1] ?? 0;
      out[to + 2] = loaded.data[from + 2] ?? 0;
    }
  }
  return out;
}
