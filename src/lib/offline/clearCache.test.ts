import { clearDownloads, downloadCaches, formatBytes, storageUsed } from './clearCache';

describe('Clear Cache', () => {
  it('picks our download caches and keeps the app and other sites', () => {
    expect(
      downloadCaches([
        'plant-id-app-3',
        'plant-id-plants-2',
        'plant-id-model-iris-1',
        'x-plant-id',
      ]),
    ).toEqual(['plant-id-plants-2', 'plant-id-model-iris-1']);
  });

  it('deletes them and says how many', async () => {
    const names = new Set(['plant-id-app-3', 'plant-id-plants-2']);
    const store = {
      keys: async () => [...names],
      delete: async (name: string) => names.delete(name),
    } as unknown as CacheStorage;
    expect(await clearDownloads(store)).toBe(1);
    expect([...names]).toEqual(['plant-id-app-3']);
    expect(await clearDownloads(undefined)).toBe(0);
  });

  it('reads and formats the space used', async () => {
    expect(await storageUsed({ estimate: async () => ({ usage: 1234 }) })).toBe(1234);
    expect(await storageUsed({ estimate: () => Promise.reject(new Error('no')) })).toBeUndefined();
    expect(formatBytes(308_000_000)).toBe('308 MB');
    expect(formatBytes(1_250_000)).toBe('1.3 MB');
    expect(formatBytes(40_000)).toBe('40 KB');
    expect(formatBytes(10)).toBe('1 KB');
  });
});
