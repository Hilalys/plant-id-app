import 'fake-indexeddb/auto';
import { closeDatabase, openDatabase, StorageUnavailableError } from './database';
import {
  addToGarden,
  listGarden,
  onGardenChange,
  removeGardenEntry,
  renameGardenEntry,
  restoreGardenEntry,
} from './garden';

beforeEach(async () => {
  await closeDatabase();
  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase('plant-id');
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
  });
});

describe('garden storage', () => {
  it('starts empty and lists entries newest first', async () => {
    expect(await listGarden()).toEqual([]);
    await addToGarden('monstera-deliciosa', 1_000);
    await addToGarden('aloe-vera', 3_000);
    await addToGarden('monstera-deliciosa', 2_000);

    const entries = await listGarden();
    expect(entries.map((entry) => [entry.plantId, entry.addedAt])).toEqual([
      ['aloe-vera', 3_000],
      ['monstera-deliciosa', 2_000],
      ['monstera-deliciosa', 1_000],
    ]);
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(3);
  });

  it('keeps entries after the database is closed and opened again', async () => {
    await addToGarden('aloe-vera');
    await closeDatabase();
    expect((await listGarden()).map((entry) => entry.plantId)).toEqual(['aloe-vera']);
  });

  it('renames an entry, and an empty name goes back to the common name', async () => {
    const entry = await addToGarden('aloe-vera');
    await renameGardenEntry(entry.id, '  Kitchen aloe ');
    expect((await listGarden())[0]?.nickname).toBe('Kitchen aloe');

    await renameGardenEntry(entry.id, '   ');
    expect((await listGarden())[0]).not.toHaveProperty('nickname');
  });

  it('marks mushrooms, and keeps the mark when a name is set and cleared', async () => {
    const plant = await addToGarden('aloe-vera');
    const mushroom = await addToGarden('amanita-muscaria', 1_000, 'mushroom');
    expect(plant).not.toHaveProperty('kind');
    expect(mushroom.kind).toBe('mushroom');

    await renameGardenEntry(mushroom.id, 'Red one');
    await renameGardenEntry(mushroom.id, '');
    const saved = (await listGarden()).find((entry) => entry.id === mushroom.id);
    expect(saved).toEqual({
      id: mushroom.id,
      plantId: 'amanita-muscaria',
      addedAt: 1_000,
      kind: 'mushroom',
    });
  });

  it('removes an entry and can put it back exactly as it was', async () => {
    const entry = await addToGarden('aloe-vera', 5_000);
    const removed = await removeGardenEntry(entry.id);
    expect(await listGarden()).toEqual([]);
    expect(removed).toEqual(entry);

    if (removed) await restoreGardenEntry(removed);
    expect(await listGarden()).toEqual([entry]);
    expect(await removeGardenEntry('missing')).toBeUndefined();
  });

  it('tells listeners about every change, until they unsubscribe', async () => {
    const listener = vi.fn();
    const unsubscribe = onGardenChange(listener);
    const entry = await addToGarden('aloe-vera');
    await renameGardenEntry(entry.id, 'Aloe');
    await removeGardenEntry(entry.id);
    expect(listener).toHaveBeenCalledTimes(3);

    unsubscribe();
    await addToGarden('aloe-vera');
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it('says plainly when the browser has no storage', async () => {
    await closeDatabase();
    await expect(openDatabase(null)).rejects.toBeInstanceOf(StorageUnavailableError);
    // A later attempt with storage available still works.
    expect(await listGarden()).toEqual([]);
  });
});
