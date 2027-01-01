import { GARDEN_STORE, newId, run } from './database';

/**
 * What a Garden entry is: a plant we have notes on, a mushroom, or a
 * scanned plant without notes, kept with its name and photo.
 */
export type GardenKind = 'plant' | 'mushroom' | 'scan';

/** One plant (or mushroom) someone keeps in their Garden. */
export interface GardenEntry {
  /** Unique per entry: the same species can be in the Garden twice. */
  readonly id: string;
  /**
   * The data id ("monstera-deliciosa"), for its photo, names and page. For a
   * mushroom it's the mushroom's id, and for a scanned plant the model's name
   * for it; the field keeps its name so older Gardens need no upgrade.
   */
  readonly plantId: string;
  /** Missing means a plant we have notes on. */
  readonly kind?: 'mushroom' | 'scan';
  /** The scan's own photo, for a scanned plant. */
  readonly photo?: Blob;
  /** A name the person gave it ("Kitchen monstera"); the common name when unset. */
  readonly nickname?: string;
  /** When it was added, in ms since 1970, for "newest first". */
  readonly addedAt: number;
}

type Listener = () => void;
const listeners = new Set<Listener>();

/** Called after every change, so open screens refresh. Returns an unsubscribe. */
export function onGardenChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function changed() {
  listeners.forEach((listener) => listener());
}

/** Every entry, newest first. */
export async function listGarden(): Promise<GardenEntry[]> {
  const entries = await run<GardenEntry[]>(GARDEN_STORE, 'readonly', (store) =>
    store.index('addedAt').getAll(),
  );
  return entries.reverse();
}

export async function addToGarden(
  plantId: string,
  now = Date.now(),
  kind: GardenKind = 'plant',
  photo?: Blob,
): Promise<GardenEntry> {
  const entry: GardenEntry = {
    id: newId(),
    plantId,
    addedAt: now,
    ...(kind !== 'plant' && { kind }),
    ...(photo && { photo }),
  };
  await run(GARDEN_STORE, 'readwrite', (store) => store.add(entry));
  changed();
  return entry;
}

function withoutNickname(entry: GardenEntry): GardenEntry {
  const next: { -readonly [Key in keyof GardenEntry]: GardenEntry[Key] } = { ...entry };
  delete next.nickname;
  return next;
}

/** Gives an entry its own name; an empty name goes back to the common name. */
export async function renameGardenEntry(id: string, nickname: string): Promise<void> {
  const current = await run<GardenEntry | undefined>(GARDEN_STORE, 'readonly', (store) =>
    store.get(id),
  );
  if (!current) return;
  const trimmed = nickname.trim();
  const next: GardenEntry = trimmed ? { ...current, nickname: trimmed } : withoutNickname(current);
  await run(GARDEN_STORE, 'readwrite', (store) => store.put(next));
  changed();
}

/** Removes an entry and returns it, so it can be put back with undo. */
export async function removeGardenEntry(id: string): Promise<GardenEntry | undefined> {
  const current = await run<GardenEntry | undefined>(GARDEN_STORE, 'readonly', (store) =>
    store.get(id),
  );
  if (!current) return undefined;
  await run(GARDEN_STORE, 'readwrite', (store) => store.delete(id));
  changed();
  return current;
}

/** Puts a removed entry back exactly as it was (same id and date). */
export async function restoreGardenEntry(entry: GardenEntry): Promise<void> {
  await run(GARDEN_STORE, 'readwrite', (store) => store.put(entry));
  changed();
}
