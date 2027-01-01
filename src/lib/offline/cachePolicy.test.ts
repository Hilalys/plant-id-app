import {
  appCacheName,
  currentCaches,
  folderCacheName,
  staleCaches,
  strategyFor,
} from './cachePolicy';
import type { RequestInfo } from './cachePolicy';

const scope = 'https://example.test/plant-id/';
const folders = { model: 'm1', litert: 'r1', plants: 'p1' };

function get(path: string, extra: Partial<RequestInfo> = {}): RequestInfo {
  return { url: new URL(path, scope).href, method: 'GET', mode: 'cors', range: false, ...extra };
}

const strategy = (request: RequestInfo) => strategyFor(request, scope, 'a1', folders);

describe('strategyFor', () => {
  it('serves the app shell from the network first, for page loads and index.html', () => {
    const shell = { kind: 'app-shell', cache: 'plant-id-app-a1' };
    expect(strategy(get('./', { mode: 'navigate' }))).toEqual(shell);
    expect(strategy(get('./'))).toEqual(shell);
    expect(strategy(get('index.html'))).toEqual(shell);
  });

  it('serves hashed build files from the app cache first', () => {
    expect(strategy(get('assets/index-abc123.js'))).toEqual({
      kind: 'cache-first',
      cache: 'plant-id-app-a1',
    });
  });

  it('caches the model, its runtime and plant photos on first use, each in its own cache', () => {
    expect(strategy(get('model/iris/plants.tflite'))).toEqual({
      kind: 'cache-first',
      cache: 'plant-id-model-m1',
    });
    expect(strategy(get('litert/litert_wasm_internal.wasm'))).toEqual({
      kind: 'cache-first',
      cache: 'plant-id-litert-r1',
    });
    expect(strategy(get('plants/aloe-vera.jpg'))).toEqual({
      kind: 'cache-first',
      cache: 'plant-id-plants-p1',
    });
  });

  it('uses the network first for other files of the app, such as the icon', () => {
    expect(strategy(get('favicon.svg'))).toEqual({ kind: 'network-first' });
    expect(strategy(get('manifest.webmanifest'))).toEqual({ kind: 'network-first' });
    // A file named like a folder is not inside it.
    expect(strategy(get('model'))).toEqual({ kind: 'network-first' });
  });

  it('leaves other sites, other paths, writes and range requests alone', () => {
    const ignore = { kind: 'ignore' };
    expect(strategy(get('https://other.test/plant-id/index.html'))).toEqual(ignore);
    expect(strategy(get('https://example.test/elsewhere/'))).toEqual(ignore);
    expect(strategy(get('index.html', { method: 'POST' }))).toEqual(ignore);
    expect(strategy(get('plants/aloe-vera.jpg', { range: true }))).toEqual(ignore);
  });
});

describe('cache names', () => {
  it('names every cache the current version uses', () => {
    expect(appCacheName('a1')).toBe('plant-id-app-a1');
    expect(folderCacheName('model', 'm1')).toBe('plant-id-model-m1');
    expect(currentCaches('a1', folders)).toEqual([
      'plant-id-app-a1',
      'plant-id-model-m1',
      'plant-id-litert-r1',
      'plant-id-plants-p1',
    ]);
  });

  it('finds our caches from older versions and leaves the rest', () => {
    const keep = currentCaches('a2', folders);
    expect(
      staleCaches(
        ['plant-id-app-a1', 'plant-id-app-a2', 'plant-id-model-m0', 'plant-id-model-m1', 'other'],
        keep,
      ),
    ).toEqual(['plant-id-app-a1', 'plant-id-model-m0']);
  });
});
