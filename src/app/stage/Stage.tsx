import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { PhoneStage } from './PhoneStage';
import { canShowPhone, STAGE_QUERY } from './phoneFrame';

/**
 * Shows the app as it is on phones, and inside a phone on bigger screens.
 * Once the phone is there it stays: in a window made small, CSS lets it fill
 * the page, so nothing typed or scanned is lost.
 */
export function Stage({ children }: { children: ReactNode }) {
  const [query] = useState(() => (canShowPhone() ? window.matchMedia(STAGE_QUERY) : null));
  const [staged, setStaged] = useState(query?.matches ?? false);

  useEffect(() => {
    if (!query || staged) return;
    const update = () => {
      if (query.matches) setStaged(true);
    };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [query, staged]);

  return staged ? <PhoneStage /> : children;
}
