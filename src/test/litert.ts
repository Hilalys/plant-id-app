import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { loadLiteRt } from '@litertjs/core';
import { decode } from 'jpeg-js';
import type { Pixels } from '@/lib/model/types';

const root = fileURLToPath(new URL('../../', import.meta.url));
const wasmDir = `${root}node_modules/@litertjs/core/wasm/`;

/** Reads a file from the repo, relative to its root. */
export function readRepoFile(path: string): Buffer {
  return readFileSync(`${root}${path}`);
}

let loading: Promise<unknown> | undefined;

/**
 * Loads LiteRT.js in Node (for tests in the `node` environment). In the app it
 * runs in a classic Web Worker; here Node stands in for the worker globals
 * the runtime's loader expects (`self`, `importScripts`).
 */
export function loadLiteRtInNode() {
  const scope = globalThis as Record<string, unknown>;
  scope.self ??= globalThis;
  scope.require ??= createRequire(import.meta.url);
  scope.__dirname ??= wasmDir;
  scope.importScripts ??= (url: string) => {
    const file = fileURLToPath(url);
    vm.runInThisContext(readFileSync(file, 'utf8'), { filename: file });
  };
  loading ??= loadLiteRt(pathToFileURL(wasmDir).href);
  return loading;
}

/** Decodes a JPEG test photo into RGBA pixels. */
export function decodeJpeg(path: string): Pixels {
  const image = decode(readRepoFile(path), { useTArray: true, formatAsRGBA: true });
  return {
    width: image.width,
    height: image.height,
    data: new Uint8ClampedArray(image.data.buffer, image.data.byteOffset, image.data.byteLength),
  };
}
