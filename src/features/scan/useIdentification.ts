import { useCallback, useEffect, useRef, useState } from 'react';
import { identifyPhotos } from '@/lib/model';
import type { ClassifyResponse, PhotoQuality, Prediction } from '@/lib/model';
import { findMode } from './scanModeList';
import type { ScanModeId } from './scanModeList';

/** Identifies one to three photos of the same subject with the mode's model. */
export type Identify = (photos: readonly Blob[], mode: ScanModeId) => Promise<ClassifyResponse>;

/** The app's identifier: the mode picks the on-device model. */
export const identifyOnDevice: Identify = (photos, mode) =>
  identifyPhotos(findMode(mode).model, photos);

export type Identification =
  | { readonly status: 'idle' }
  | { readonly status: 'working' }
  | {
      readonly status: 'done';
      readonly predictions: readonly Prediction[];
      readonly confident: boolean;
      readonly quality: PhotoQuality;
    }
  /** `offline`: the device had no connection when it failed, the likely cause. */
  | { readonly status: 'failed'; readonly offline: boolean };

const browserIsOnline = () => navigator.onLine;

/**
 * Runs one identification at a time. A newer scan (or leaving the screen)
 * makes an older, still-running scan's answer be ignored, so a slow first
 * scan can never overwrite a later one.
 */
export function useIdentification(identify: Identify, isOnline: () => boolean = browserIsOnline) {
  const [state, setState] = useState<Identification>({ status: 'idle' });
  const latest = useRef(0);

  useEffect(
    () => () => {
      latest.current++;
    },
    [],
  );

  /** Resolves with the outcome, or undefined when a newer photo replaced this one. */
  const run = useCallback(
    async (photos: readonly Blob[], mode: ScanModeId): Promise<Identification | undefined> => {
      const id = ++latest.current;
      setState({ status: 'working' });
      let next: Identification;
      try {
        const response = await identify(photos, mode);
        next =
          response.type === 'result'
            ? {
                status: 'done',
                predictions: response.predictions,
                confident: response.confident,
                quality: response.quality,
              }
            : { status: 'failed', offline: !isOnline() };
      } catch {
        next = { status: 'failed', offline: !isOnline() };
      }
      if (id !== latest.current) return undefined;
      setState(next);
      return next;
    },
    [identify, isOnline],
  );

  const reset = useCallback(() => {
    latest.current++;
    setState({ status: 'idle' });
  }, []);

  return { state, run, reset };
}
