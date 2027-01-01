import { useEffect, useState } from 'react';
import { listScans } from '@/lib/storage';
import type { ScanRecord } from '@/lib/storage';

export type ScanHistoryState =
  { status: 'loading' } | { status: 'ready'; scans: ScanRecord[] } | { status: 'unavailable' };

/** Saved scans, newest first, read once when the screen opens. */
export function useScanHistory(): ScanHistoryState {
  const [state, setState] = useState<ScanHistoryState>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    listScans().then(
      (scans) => active && setState({ status: 'ready', scans }),
      () => active && setState({ status: 'unavailable' }),
    );
    return () => {
      active = false;
    };
  }, []);
  return state;
}
