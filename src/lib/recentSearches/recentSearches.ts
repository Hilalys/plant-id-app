/**
 * The last few things someone searched for, on this device only.
 * Storage can be missing or blocked (private mode); then the list is just
 * empty and nothing breaks.
 */
const KEY = 'plant-id:recent-searches';
export const RECENT_LIMIT = 5;

export function getRecentSearches(storage: Storage | undefined = safeStorage()): string[] {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(KEY) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string').slice(0, RECENT_LIMIT)
      : [];
  } catch {
    return [];
  }
}

/** Puts a search first (once, ignoring case) and keeps the newest few. */
export function addRecentSearch(
  query: string,
  storage: Storage | undefined = safeStorage(),
): string[] {
  const trimmed = query.trim().replace(/\s+/g, ' ');
  const current = getRecentSearches(storage);
  if (!trimmed) return current;
  const next = [
    trimmed,
    ...current.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
  ].slice(0, RECENT_LIMIT);
  save(next, storage);
  return next;
}

export function clearRecentSearches(storage: Storage | undefined = safeStorage()): void {
  save([], storage);
}

function save(items: string[], storage: Storage | undefined) {
  try {
    storage?.setItem(KEY, JSON.stringify(items));
  } catch {
    // Not saved: the list just won't remember this one.
  }
}

function safeStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
