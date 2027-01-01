import { useSyncExternalStore } from 'react';

/**
 * A small value kept in localStorage on this device only, that screens
 * can subscribe to. Storage can be missing or blocked (private mode); then
 * the value lives in memory for this visit and nothing breaks.
 */
export interface LocalStore<T> {
  get(): T;
  set(value: T): void;
  update(change: (current: T) => T): void;
  reset(): void;
  subscribe(listener: () => void): () => void;
  /** React hook: the current value, re-rendering on every change. */
  use(): T;
}

export function createLocalStore<T>(
  key: string,
  parse: (raw: unknown) => T,
  fallback: T,
  storage: () => Storage | undefined = safeStorage,
): LocalStore<T> {
  const listeners = new Set<() => void>();
  let cached: { value: T } | undefined;

  function read(): T {
    try {
      const raw = storage()?.getItem(key);
      return raw == null ? fallback : parse(JSON.parse(raw));
    } catch {
      return fallback;
    }
  }

  function get(): T {
    cached ??= { value: read() };
    return cached.value;
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function set(value: T) {
    cached = { value };
    try {
      storage()?.setItem(key, JSON.stringify(value));
    } catch {
      // Not saved (blocked or full): kept in memory for this visit.
    }
    notify();
  }

  function reset() {
    cached = { value: fallback };
    try {
      storage()?.removeItem(key);
    } catch {
      // Nothing saved to remove.
    }
    notify();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    // Another tab changed it: read again.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return;
      cached = undefined;
      listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }

  return {
    get,
    set,
    update: (change) => set(change(get())),
    reset,
    subscribe,
    use: () => useSyncExternalStore(subscribe, get, get),
  };
}

/** True for a plain object (what JSON.parse gives for `{…}`). */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
