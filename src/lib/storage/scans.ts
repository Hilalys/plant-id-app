import { newId, run, SCANS_STORE } from './database';

/** One past scan, for Scan History. Kept on this device only. */
export interface ScanRecord {
  readonly id: string;
  /** When the scan finished, in ms since 1970. */
  readonly scannedAt: number;
  /** The model's best label ("Epipremnum aureum"), or undefined when it wasn't sure. */
  readonly label?: string;
  /** The model's score for that label, shown in words. */
  readonly score?: number;
  /**
   * What was scanned: a mushroom (fungi model labels), a leaf checked for
   * problems (Diagnose, PlantVillage labels), or a plant when missing.
   */
  readonly subject?: 'mushroom' | 'diagnosis';
  /** A small copy of the photo, so the list can show it (recognition over recall). */
  readonly thumbnail?: Blob;
}

export type NewScan = Omit<ScanRecord, 'id' | 'scannedAt'>;

/** History keeps the newest scans only, so it never fills the device. */
export const HISTORY_LIMIT = 50;

/** Every saved scan, newest first. */
export async function listScans(): Promise<ScanRecord[]> {
  const records = await run<ScanRecord[]>(SCANS_STORE, 'readonly', (store) =>
    store.index('scannedAt').getAll(),
  );
  return records.reverse();
}

/** Saves a scan and drops the oldest ones beyond the limit. */
export async function recordScan(scan: NewScan, now = Date.now()): Promise<ScanRecord> {
  const record: ScanRecord = { ...scan, id: newId(), scannedAt: now };
  await run(SCANS_STORE, 'readwrite', (store) => store.add(record));
  const keys = await run<IDBValidKey[]>(SCANS_STORE, 'readonly', (store) =>
    store.index('scannedAt').getAllKeys(),
  );
  // Index order is oldest first.
  for (const key of keys.slice(0, Math.max(0, keys.length - HISTORY_LIMIT))) {
    await run(SCANS_STORE, 'readwrite', (store) => store.delete(key));
  }
  return record;
}
