import { useEffect, useState } from 'react';
import { listGarden, onGardenChange } from '@/lib/storage';
import type { GardenEntry } from '@/lib/storage';

export type GardenState =
  { status: 'loading' } | { status: 'ready'; entries: GardenEntry[] } | { status: 'unavailable' };

/** The saved Garden, kept up to date when it changes anywhere in the app. */
export function useGarden(): GardenState {
  const [state, setState] = useState<GardenState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    const load = () => {
      listGarden().then(
        (entries) => active && setState({ status: 'ready', entries }),
        () => active && setState({ status: 'unavailable' }),
      );
    };
    load();
    const unsubscribe = onGardenChange(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return state;
}
