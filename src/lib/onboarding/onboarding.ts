/**
 * Remembers on this device that onboarding was seen (finished or skipped).
 * Storage can be missing or blocked (private mode); then onboarding simply
 * shows again next time, and nothing breaks.
 */
const KEY = 'plant-id:onboarding-done';

export function hasSeenOnboarding(storage: Storage | undefined = safeStorage()): boolean {
  try {
    return storage?.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingSeen(storage: Storage | undefined = safeStorage()): void {
  try {
    storage?.setItem(KEY, '1');
  } catch {
    // Not saved: onboarding shows again on the next visit.
  }
}

function safeStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
