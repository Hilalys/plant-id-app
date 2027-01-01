import { useEffect } from 'react';

/**
 * "Download all to library": while on, fetches these photos once each, so the
 * service worker keeps them and the plants' pages show them offline.
 */
export function useDownloadPhotos(on: boolean, photos: readonly string[]) {
  const list = photos.join('\n');
  useEffect(() => {
    if (!on || !list) return;
    for (const src of new Set(list.split('\n'))) {
      // Offline or blocked: the photo is fetched the next time the Garden opens.
      fetch(src).catch(() => undefined);
    }
  }, [on, list]);
}
