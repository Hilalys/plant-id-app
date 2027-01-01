/**
 * Light meter: a rough reading from the camera picture.
 * Phone cameras adjust their exposure to the scene, so this can't measure
 * lux; it tells bright from dim, and the screen says so plainly.
 */
import type { LightLevel } from '@/data/plants';

/** Average brightness of RGBA pixels, 0 (black) to 255 (white), as the eye weighs colors. */
export function averageBrightness(data: Uint8ClampedArray): number {
  let total = 0;
  let count = 0;
  for (let i = 0; i + 3 < data.length; i += 4) {
    // Rec. 709 luma weights on the camera's (gamma-encoded) values.
    total += 0.2126 * (data[i] ?? 0) + 0.7152 * (data[i + 1] ?? 0) + 0.0722 * (data[i + 2] ?? 0);
    count += 1;
  }
  return count === 0 ? 0 : total / count;
}

/** Upper brightness bound of each level, dimmest first. */
const THRESHOLDS: readonly (readonly [LightLevel, number])[] = [
  ['low', 45],
  ['medium', 100],
  ['bright-indirect', 175],
];

/** Which care level a brightness reading is closest to. */
export function lightLevelFor(brightness: number): LightLevel {
  return THRESHOLDS.find(([, max]) => brightness < max)?.[0] ?? 'direct';
}

/** Dimmest to brightest, for the four-step meter. */
export const LIGHT_LEVELS: readonly LightLevel[] = ['low', 'medium', 'bright-indirect', 'direct'];

/** Side (px) of the small copy of the picture that is averaged: fast, and enough. */
export const SAMPLE_SIZE = 32;

/** Reads the current video frame's brightness, or undefined when there is no picture yet. */
export function readBrightness(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement = document.createElement('canvas'),
): number | undefined {
  if (video.videoWidth === 0 || video.videoHeight === 0) return undefined;
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return undefined;
  context.drawImage(video, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  return averageBrightness(context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data);
}
