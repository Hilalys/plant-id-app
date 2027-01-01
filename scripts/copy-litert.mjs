// Copies the LiteRT.js WebAssembly runtime from node_modules into public/litert/,
// so the app serves it itself (no CDN, works offline). Runs before dev and build.
// Only the two single-threaded builds are needed: LiteRT.js picks the fast one
// where the browser supports relaxed SIMD and the compatible one elsewhere.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'node_modules', '@litertjs', 'core', 'wasm');
const to = join(root, 'public', 'litert');
const files = ['litert_wasm_internal', 'litert_wasm_compat_internal'].flatMap((name) => [
  `${name}.js`,
  `${name}.wasm`,
]);

mkdirSync(to, { recursive: true });
for (const file of files) copyFileSync(join(from, file), join(to, file));
console.log(`Copied the LiteRT.js runtime (${files.length} files) to public/litert/.`);
