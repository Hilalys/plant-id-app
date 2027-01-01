import { createLocalStore, isRecord } from '@/lib/localStore';

/** Settings choices, on this device only. */
export interface Preferences {
  /** In-app reminder notes (Home and Reminders). */
  readonly notifications: boolean;
  /** Save each camera photo to the device after a scan (Settings). Off until chosen. */
  readonly autosavePhotos: boolean;
  /** "Download all to library": keep listed photos for offline use. */
  readonly downloadLibrary: boolean;
  readonly language: 'en';
}

const defaults: Preferences = {
  notifications: true,
  autosavePhotos: false,
  downloadLibrary: false,
  language: 'en',
};

function parsePreferences(raw: unknown): Preferences {
  if (!isRecord(raw)) return defaults;
  return {
    notifications: typeof raw.notifications === 'boolean' ? raw.notifications : true,
    autosavePhotos: raw.autosavePhotos === true,
    downloadLibrary: raw.downloadLibrary === true,
    language: 'en',
  };
}

const store = createLocalStore('plant-id:preferences', parsePreferences, defaults);

export const getPreferences = store.get;
export const usePreferences = store.use;

export function setPreference<K extends keyof Preferences>(key: K, value: Preferences[K]): void {
  store.update((current) => ({ ...current, [key]: value }));
}
