import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { LightLevel } from '@/data/plants';
import { lightLevelFor, readBrightness } from '@/lib/light';

/** How often the picture is read, in ms: steady enough to read, quick enough to follow. */
export const READ_EVERY = 500;

export type BrightnessReader = (
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
) => number | undefined;

/**
 * Reads the live camera picture twice a second and returns the light level.
 * Skips readings while the screen is hidden (another tab, phone locked).
 */
export function useLightReading(
  videoRef: RefObject<HTMLVideoElement | null>,
  live: boolean,
  read: BrightnessReader = readBrightness,
): LightLevel | undefined {
  const [level, setLevel] = useState<LightLevel>();

  useEffect(() => {
    if (!live) return undefined;
    const canvas = document.createElement('canvas');
    const timer = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || document.hidden) return;
      const brightness = read(video, canvas);
      if (brightness !== undefined) setLevel(lightLevelFor(brightness));
    }, READ_EVERY);
    return () => {
      window.clearInterval(timer);
      setLevel(undefined);
    };
  }, [live, read, videoRef]);

  return level;
}
