// @vitest-environment node
import { Script } from 'node:vm';
import { bundleServiceWorker } from '../../../scripts/service-worker-plugin.ts';

describe('the built service worker', () => {
  it('is one classic script, with nothing to import', async () => {
    const code = await bundleServiceWorker(process.cwd());
    // Browsers run sw.js as a classic script: an import or export is a syntax error.
    expect(() => new Script(code)).not.toThrow();
    expect(code).toContain('__PRECACHE_MANIFEST__');
  }, 30_000);
});
