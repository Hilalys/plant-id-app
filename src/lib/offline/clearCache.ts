import { CACHE_PREFIX } from './cachePolicy';

/*
 * Settings › Clear Cache. Removes what the app downloaded on first use
 * (plant photos, the scan models and their runtime), which the service
 * worker keeps for offline use. The app itself stays cached so it still
 * opens offline, and nothing personal is touched: Garden, scans, reminders
 * and chats live in other storage.
 */

/** Our download caches: everything of ours except the app shell. */
export function downloadCaches(names: readonly string[]): string[] {
  return names.filter(
    (name) => name.startsWith(CACHE_PREFIX) && !name.startsWith(`${CACHE_PREFIX}app-`),
  );
}

/** Deletes the download caches; returns how many were removed. */
export async function clearDownloads(
  store: CacheStorage | undefined = globalThis.caches,
): Promise<number> {
  if (!store) return 0;
  const names = downloadCaches(await store.keys());
  await Promise.all(names.map((name) => store.delete(name)));
  return names.length;
}

/** How much this app keeps on the device, all storage together; undefined if the browser won't say. */
export async function storageUsed(
  storage: Pick<StorageManager, 'estimate'> | undefined = globalThis.navigator?.storage,
): Promise<number | undefined> {
  try {
    const estimate = await storage?.estimate();
    return estimate?.usage;
  } catch {
    return undefined;
  }
}

/** "308 MB", "1.2 MB", "40 KB". */
export function formatBytes(bytes: number): string {
  const mb = bytes / 1_000_000;
  if (mb >= 10) return `${Math.round(mb)} MB`;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1000))} KB`;
}
