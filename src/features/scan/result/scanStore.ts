import type { ScanOutcome } from './scanOutcome';

/**
 * Recent scans, in memory. History entries carry only a scan's id: browsers
 * drop history state that holds a photo (a Blob) when you go Back, and a
 * photo is too big to copy into every entry anyway. A reload starts empty,
 * so the result screen then opens the camera instead.
 */
const KEEP = 5;
const scans = new Map<string, ScanOutcome>();
let nextId = 1;

export type ScanRef = { readonly scanId: string };

export function saveScan(outcome: ScanOutcome): ScanRef {
  const scanId = String(nextId++);
  scans.set(scanId, outcome);
  // Keep the photos of the last few scans only (Back still works for those).
  for (const old of scans.keys()) {
    if (scans.size <= KEEP) break;
    scans.delete(old);
  }
  return { scanId };
}

/** The scan a history entry points to, if it is still in memory. */
export function findScan(state: unknown): ScanOutcome | undefined {
  if (typeof state !== 'object' || state === null) return undefined;
  const { scanId } = state as Record<string, unknown>;
  return typeof scanId === 'string' ? scans.get(scanId) : undefined;
}
