/**
 * The app's one IndexedDB database. Everything stays on this device:
 * no accounts, no server. Opened lazily, once per page.
 */
const DB_NAME = 'plant-id';
const DB_VERSION = 3;

export const GARDEN_STORE = 'garden';
export const SCANS_STORE = 'scans';
export const REMINDERS_STORE = 'reminders';

let opening: Promise<IDBDatabase> | undefined;

/** Thrown when the browser has no IndexedDB, or refuses it (some private modes). */
export class StorageUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('Saving on this device is not available in this browser.', { cause });
    this.name = 'StorageUnavailableError';
  }
}

function upgrade(db: IDBDatabase) {
  if (!db.objectStoreNames.contains(GARDEN_STORE)) {
    const store = db.createObjectStore(GARDEN_STORE, { keyPath: 'id' });
    store.createIndex('addedAt', 'addedAt');
  }
  // Version 2: Scan History.
  if (!db.objectStoreNames.contains(SCANS_STORE)) {
    const store = db.createObjectStore(SCANS_STORE, { keyPath: 'id' });
    store.createIndex('scannedAt', 'scannedAt');
  }
  // Version 3: care reminders.
  if (!db.objectStoreNames.contains(REMINDERS_STORE)) {
    const store = db.createObjectStore(REMINDERS_STORE, { keyPath: 'id' });
    store.createIndex('nextDue', 'nextDue');
  }
}

export function openDatabase(factory: IDBFactory | null = globalThis.indexedDB ?? null) {
  if (opening) return opening;
  const attempt = new Promise<IDBDatabase>((resolve, reject) => {
    if (!factory) {
      reject(new StorageUnavailableError());
      return;
    }
    let request: IDBOpenDBRequest;
    try {
      request = factory.open(DB_NAME, DB_VERSION);
    } catch (error) {
      reject(new StorageUnavailableError(error));
      return;
    }
    request.onupgradeneeded = () => upgrade(request.result);
    request.onsuccess = () => {
      const db = request.result;
      // Another tab upgraded the database: close so it isn't blocked.
      db.onversionchange = () => {
        db.close();
        opening = undefined;
      };
      resolve(db);
    };
    request.onerror = () => reject(new StorageUnavailableError(request.error));
    request.onblocked = () => reject(new StorageUnavailableError('blocked'));
  });
  // A failed attempt can be retried later (e.g. after the person allows storage).
  opening = attempt.catch((error: unknown) => {
    opening = undefined;
    throw error;
  });
  return opening;
}

/** For tests: forget the open connection so the next call opens a fresh one. */
export async function closeDatabase() {
  const current = opening;
  opening = undefined;
  if (current) (await current.catch(() => undefined))?.close();
}

/** A unique id for a new record. */
export function newId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

/** Runs one request in its own transaction and resolves with its result. */
export async function run<T>(
  storeName: string,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const request = operation(transaction.objectStore(storeName));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error ?? request.error);
    transaction.onabort = () => reject(transaction.error ?? new Error('Saving was cancelled.'));
  });
}
