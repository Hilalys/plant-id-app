/**
 * Which cache answers which request, for the service worker. Pure functions,
 * so the rules are tested without a browser.
 *
 * - The app shell (index.html) comes from the network first, so updates show
 *   up at once, and from the cache when offline.
 * - Built files in assets/ have a content hash in their name, so the cached
 *   copy is always right: cache first.
 * - The big folders (the model, its runtime, plant photos) are cached the
 *   first time they're used, each in its own cache named after a hash of the
 *   folder's contents. Changing a photo doesn't throw away the 9 MB model.
 */

export const CACHE_PREFIX = 'plant-id-';

/** Content hash per cached-on-use folder, e.g. { model: 'a1b2c3', plants: '…' }. */
export type FolderVersions = Readonly<Record<string, string>>;

export type Strategy =
  | { kind: 'app-shell'; cache: string }
  | { kind: 'cache-first'; cache: string }
  | { kind: 'network-first' }
  | { kind: 'ignore' };

export type RequestInfo = {
  url: string;
  method: string;
  mode: string;
  range: boolean;
};

export function appCacheName(appVersion: string): string {
  return `${CACHE_PREFIX}app-${appVersion}`;
}

export function folderCacheName(folder: string, version: string): string {
  return `${CACHE_PREFIX}${folder}-${version}`;
}

/** Every cache the current version uses. */
export function currentCaches(appVersion: string, folders: FolderVersions): string[] {
  return [
    appCacheName(appVersion),
    ...Object.entries(folders).map(([folder, version]) => folderCacheName(folder, version)),
  ];
}

/** Our caches from older versions, to delete. Other apps' caches are left alone. */
export function staleCaches(existing: readonly string[], current: readonly string[]): string[] {
  return existing.filter((name) => name.startsWith(CACHE_PREFIX) && !current.includes(name));
}

export function strategyFor(
  request: RequestInfo,
  scope: string,
  appVersion: string,
  folders: FolderVersions,
): Strategy {
  // Only plain reads from this app. Range requests (media seeking) go straight through.
  if (request.method !== 'GET' || request.range) return { kind: 'ignore' };
  const url = new URL(request.url);
  const base = new URL(scope);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
    return { kind: 'ignore' };
  }

  const path = url.pathname.slice(base.pathname.length);
  const app = appCacheName(appVersion);
  if (request.mode === 'navigate' || path === '' || path === 'index.html') {
    return { kind: 'app-shell', cache: app };
  }
  if (path.startsWith('assets/')) return { kind: 'cache-first', cache: app };

  const folder = path.split('/')[0] ?? '';
  const version = folders[folder];
  if (path.includes('/') && version) {
    return { kind: 'cache-first', cache: folderCacheName(folder, version) };
  }
  return { kind: 'network-first' };
}
