// Build step for the service worker. Once every file of the app is
// written, this builds src/lib/offline/serviceWorker.ts as sw.js next to
// index.html and fills in what the worker must know: the files to cache on
// install, and a content hash for the app and for each folder with its own cache.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { build } from 'vite';
import type { Plugin } from 'vite';

export const SERVICE_WORKER_ENTRY = 'src/lib/offline/serviceWorker.ts';
export const SERVICE_WORKER_FILE = 'sw.js';

/**
 * Folders with their own cache, so an app update doesn't download them again.
 * The model and its runtime (about 20 MB) are cached the first time a scan
 * needs them; the plant photos (about 3.5 MB) and mushroom photos (about
 * 1 MB) on install, so every page still has its photo offline.
 */
const FOLDERS = ['model', 'litert', 'plants', 'mushrooms'];
const INSTALL_FOLDERS = ['plants', 'mushrooms'];

export function serviceWorkerPlugin(): Plugin {
  let root = '';
  let outDir = '';
  return {
    name: 'plant-id-service-worker',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = resolve(root, config.build.outDir);
    },
    async writeBundle() {
      const files = listFiles(outDir);
      const precache = files.filter(
        (file) =>
          file !== SERVICE_WORKER_FILE &&
          !file.endsWith('.map') &&
          !FOLDERS.some((folder) => file.startsWith(`${folder}/`)),
      );
      const inFolder = (folder: string) => files.filter((file) => file.startsWith(`${folder}/`));
      const folders = Object.fromEntries(
        FOLDERS.map((folder) => [folder, hashFiles(outDir, inFolder(folder))]),
      );
      const installFiles = Object.fromEntries(
        INSTALL_FOLDERS.map((folder) => [folder, inFolder(folder)]),
      );

      let code = await bundleServiceWorker(root);
      const values: Record<string, unknown> = {
        __PRECACHE_MANIFEST__: precache,
        __APP_VERSION__: hashFiles(outDir, precache),
        __FOLDER_VERSIONS__: folders,
        __INSTALL_FILES__: installFiles,
      };
      for (const [name, value] of Object.entries(values)) {
        if (!code.includes(name)) throw new Error(`${SERVICE_WORKER_FILE}: ${name} not found`);
        code = code.replaceAll(name, JSON.stringify(value));
      }
      writeFileSync(join(outDir, SERVICE_WORKER_FILE), code);
    },
  };
}

/**
 * The worker as one self-contained script. It has a build of its own because
 * browsers run it as a classic script, where a single `import` stops it from
 * starting: built together with the app, any code the two share would move to
 * a file that the worker has to import.
 */
export async function bundleServiceWorker(root: string): Promise<string> {
  const result = await build({
    root,
    configFile: false,
    publicDir: false,
    logLevel: 'warn',
    build: {
      write: false,
      rollupOptions: { input: resolve(root, SERVICE_WORKER_ENTRY), output: { format: 'iife' } },
    },
  });
  const outputs = Array.isArray(result) ? result : [result];
  const chunks = outputs.flatMap((output) => ('output' in output ? output.output : []));
  const [chunk] = chunks;
  if (chunks.length !== 1 || chunk?.type !== 'chunk') {
    throw new Error(`${SERVICE_WORKER_FILE}: expected one script`);
  }
  return chunk.code;
}

/** Every file under dir, as sorted paths with forward slashes. */
function listFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort();
}

/** Short hash of the files' names and contents. */
function hashFiles(dir: string, files: readonly string[]): string {
  const hash = createHash('sha256');
  for (const file of files) hash.update(file).update(readFileSync(join(dir, file)));
  return hash.digest('hex').slice(0, 12);
}
