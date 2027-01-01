/**
 * The service worker: lets the app open and work without a connection after
 * the first visit. Built on its own as sw.js by
 * scripts/service-worker-plugin.ts, which also fills in the three constants
 * below. Nothing here talks to any server other than the app's own.
 */
import {
  appCacheName,
  currentCaches,
  folderCacheName,
  staleCaches,
  strategyFor,
} from './cachePolicy';
import type { FolderVersions } from './cachePolicy';

declare const __PRECACHE_MANIFEST__: readonly string[];
declare const __APP_VERSION__: string;
declare const __FOLDER_VERSIONS__: FolderVersions;
/** Files of a folder to cache on install (the plant photos), by folder. */
declare const __INSTALL_FILES__: Readonly<Record<string, readonly string[]>>;

/** The parts of the service worker scope this file uses (the DOM types describe a window). */
type ExtendableEventLike = Event & { waitUntil(promise: Promise<unknown>): void };
type FetchEventLike = ExtendableEventLike & {
  readonly request: Request;
  respondWith(response: Promise<Response>): void;
};
type ServiceWorkerScopeLike = {
  readonly registration: { readonly scope: string };
  readonly clients: { claim(): Promise<void> };
  skipWaiting(): Promise<void>;
  addEventListener(
    type: 'install' | 'activate',
    listener: (event: ExtendableEventLike) => void,
  ): void;
  addEventListener(type: 'fetch', listener: (event: FetchEventLike) => void): void;
};

const worker = self as unknown as ServiceWorkerScopeLike;
const scope = worker.registration.scope;
const shellUrl = new URL('index.html', scope).href;
/**
 * Cached files are the same whoever asks, so a Vary header (some hosts send
 * "Vary: Origin") must not make a module script miss its cached copy.
 */
const MATCH = { ignoreVary: true } satisfies CacheQueryOptions;

worker.addEventListener('install', (event) => {
  // The app itself must be complete, or this version doesn't install. Photos
  // are a bonus: one that fails is simply fetched again when it's shown.
  event.waitUntil(
    caches
      .open(appCacheName(__APP_VERSION__))
      .then((cache) => cache.addAll(__PRECACHE_MANIFEST__.map(toUrl)))
      .then(() => Promise.all(Object.entries(__INSTALL_FILES__).map(fillFolderCache)))
      .then(() => worker.skipWaiting()),
  );
});

worker.addEventListener('activate', (event) => {
  const keep = currentCaches(__APP_VERSION__, __FOLDER_VERSIONS__);
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(staleCaches(names, keep).map((name) => caches.delete(name))))
      .then(() => worker.clients.claim()),
  );
});

worker.addEventListener('fetch', (event) => {
  const { request } = event;
  const strategy = strategyFor(
    {
      url: request.url,
      method: request.method,
      mode: request.mode,
      range: request.headers.has('range'),
    },
    scope,
    __APP_VERSION__,
    __FOLDER_VERSIONS__,
  );

  switch (strategy.kind) {
    case 'ignore':
      return;
    case 'app-shell':
      event.respondWith(networkFirst(request, () => fromCache(strategy.cache, shellUrl)));
      return;
    case 'cache-first':
      event.respondWith(cacheFirst(strategy.cache, request));
      return;
    case 'network-first':
      event.respondWith(networkFirst(request, () => caches.match(request, MATCH)));
      return;
  }
});

function toUrl(path: string): string {
  return new URL(path, scope).href;
}

/** Adds the folder's files that its cache doesn't hold yet. */
async function fillFolderCache([folder, files]: [string, readonly string[]]): Promise<void> {
  const version = __FOLDER_VERSIONS__[folder];
  if (!version) return;
  const cache = await caches.open(folderCacheName(folder, version));
  await Promise.allSettled(
    files.map(async (file) => {
      const url = toUrl(file);
      if (!(await cache.match(url, MATCH))) await cache.add(url);
    }),
  );
}

async function networkFirst(
  request: Request,
  fallback: () => Promise<Response | undefined>,
): Promise<Response> {
  try {
    return await fetch(request);
  } catch (error) {
    const cached = await fallback();
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(cacheName: string, request: Request): Promise<Response> {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, MATCH);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function fromCache(cacheName: string, url: string): Promise<Response | undefined> {
  const cache = await caches.open(cacheName);
  return cache.match(url, MATCH);
}
