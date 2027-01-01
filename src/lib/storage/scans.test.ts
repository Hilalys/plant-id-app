import 'fake-indexeddb/auto';
import { closeDatabase } from './database';
import { listGarden } from './garden';
import { HISTORY_LIMIT, listScans, recordScan } from './scans';

async function deleteDatabase() {
  await closeDatabase();
  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase('plant-id');
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
  });
}

beforeEach(deleteDatabase);

describe('scan history storage', () => {
  it('lists scans newest first, with or without a name', async () => {
    expect(await listScans()).toEqual([]);
    await recordScan({ label: 'Aloe vera' }, 1_000);
    await recordScan({}, 2_000);

    const scans = await listScans();
    expect(scans.map((scan) => [scan.label, scan.scannedAt])).toEqual([
      [undefined, 2_000],
      ['Aloe vera', 1_000],
    ]);
  });

  it(`keeps only the newest ${HISTORY_LIMIT} scans`, async () => {
    for (let i = 0; i < HISTORY_LIMIT + 2; i += 1) {
      await recordScan({ label: `Plant ${i}` }, i);
    }
    const scans = await listScans();
    expect(scans).toHaveLength(HISTORY_LIMIT);
    expect(scans.at(-1)?.label).toBe('Plant 2');
  });

  it('opens a version 1 database without losing the Garden', async () => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('plant-id', 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore('garden', { keyPath: 'id' });
        store.createIndex('addedAt', 'addedAt');
        store.add({ id: 'a', plantId: 'aloe-vera', addedAt: 1 });
      };
      request.onsuccess = () => {
        request.result.close();
        resolve();
      };
      request.onerror = () => reject(request.error);
    });

    expect((await listGarden()).map((entry) => entry.plantId)).toEqual(['aloe-vera']);
    expect(await listScans()).toEqual([]);
  });
});
