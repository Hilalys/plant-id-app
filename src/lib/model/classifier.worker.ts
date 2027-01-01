import { loadLiteRt } from '@litertjs/core';
import { createClassifier } from './classifier';
import { createFungiModel, FUNGI_FILES, FUNGI_PATH, MUSHROOM_MIN_CONFIDENCE } from './fungi';
import { createIrisModel, IRIS_FILES, IRIS_PATH, parseIrisInfo } from './iris';
import { createDiseaseModel, DISEASE_FILES, DISEASE_PATH } from './plantVillage';
import type { ModelKind, PlantModel, WorkerMessage, WorkerRequest } from './types';

/**
 * Web Worker entry. Model work runs here so the UI never freezes (Doherty
 * threshold). It must be a classic worker, not a module worker: LiteRT.js
 * loads its WebAssembly glue with `importScripts`. Everything it fetches
 * ships with the app (`public/`); nothing leaves the device.
 */

/** Folder for the LiteRT.js runtime files, copied from npm at build time. */
export const RUNTIME_PATH = 'litert/';

/**
 * Development only: Vite serves this worker as an ES module, where
 * `importScripts` throws. This stand-in fetches the script and runs it in the
 * worker's global scope, which is what `importScripts` does.
 */
function allowImportScriptsInDevelopment() {
  (self as unknown as { importScripts: (url: string) => void }).importScripts = (url) => {
    const request = new XMLHttpRequest();
    request.open('GET', url, false);
    request.send();
    (0, eval)(request.responseText);
  };
}
if (import.meta.env.DEV) allowImportScriptsInDevelopment();

let assetsUrl: string | undefined;
let runtime: Promise<unknown> | undefined;

/** Loads the runtime once; a failed load (e.g. offline) can be retried. */
function loadRuntime(url: string) {
  if (!runtime) {
    // Inside a worker the runtime can't tell which folder its script came
    // from, so it would look for its .wasm next to this worker's script.
    // LiteRT.js hands a global `Module` object to the runtime as its options;
    // `locateFile` points it at the right folder.
    (self as unknown as { Module?: object }).Module = {
      locateFile: (file: string) => new URL(file, url).href,
    };
    runtime = loadLiteRt(url).catch((error: unknown) => {
      runtime = undefined;
      throw error;
    });
  }
  return runtime;
}

async function fetchOk(url: URL): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Couldn't load ${url.pathname} (${response.status}).`);
  return response;
}

/**
 * Downloads a file and reports how far along it is, in whole percent steps.
 * Without a known size (or a readable stream) it just downloads.
 */
async function fetchBytes(url: URL, onProgress: (progress: number) => void): Promise<Uint8Array> {
  const response = await fetchOk(url);
  const total = Number(response.headers.get('content-length'));
  if (!response.body || !(total > 0)) return new Uint8Array(await response.arrayBuffer());

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  let reported = -1;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    // A compressed download can arrive larger than its header says: never pass 100%.
    const percent = Math.min(100, Math.floor((loaded / total) * 100));
    if (percent !== reported) onProgress((reported = percent) / 100);
  }

  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

function folder(path: string): URL {
  if (assetsUrl === undefined) throw new Error('The identifier was not set up.');
  return new URL(path, assetsUrl);
}

function runtimeReady() {
  return loadRuntime(new URL(RUNTIME_PATH, folder('')).href);
}

/** Iris: runtime, model (9 MB, most of the wait), labels and its card. */
async function loadPlantModel(onProgress: (progress: number) => void): Promise<PlantModel> {
  const model = folder(IRIS_PATH);
  const [, bytes, info, labels] = await Promise.all([
    runtimeReady(),
    fetchBytes(new URL(IRIS_FILES.model, model), onProgress),
    fetchOk(new URL(IRIS_FILES.info, model)).then((r) => r.json() as Promise<unknown>),
    fetchOk(new URL(IRIS_FILES.labels, model)).then((r) => r.text()),
  ]);
  return createIrisModel(bytes, parseIrisInfo(info, labels));
}

/** The fungi model (3 MB) and its labels. */
async function loadMushroomModel(onProgress: (progress: number) => void): Promise<PlantModel> {
  const model = folder(FUNGI_PATH);
  const [, bytes, labels] = await Promise.all([
    runtimeReady(),
    fetchBytes(new URL(FUNGI_FILES.model, model), onProgress),
    fetchOk(new URL(FUNGI_FILES.labels, model)).then((r) => r.text()),
  ]);
  return createFungiModel(bytes, labels);
}

/** The PlantVillage leaf model (4.6 MB) and its labels. */
async function loadDiseaseModel(onProgress: (progress: number) => void): Promise<PlantModel> {
  const model = folder(DISEASE_PATH);
  const [, bytes, labels] = await Promise.all([
    runtimeReady(),
    fetchBytes(new URL(DISEASE_FILES.model, model), onProgress),
    fetchOk(new URL(DISEASE_FILES.labels, model)).then((r) => r.text()),
  ]);
  return createDiseaseModel(bytes, labels);
}

/** The worker global, typed narrowly so the app's DOM types don't clash with worker types. */
const scope = self as unknown as {
  addEventListener(type: 'message', listener: (event: MessageEvent<WorkerRequest>) => void): void;
  postMessage(message: WorkerMessage): void;
};

const loaders: Record<ModelKind, (onProgress: (progress: number) => void) => Promise<PlantModel>> =
  { plant: loadPlantModel, mushroom: loadMushroomModel, disease: loadDiseaseModel };

/** One classifier per model, each loaded the first time its mode is used. */
const classifiers = Object.fromEntries(
  (Object.keys(loaders) as ModelKind[]).map((kind) => [
    kind,
    createClassifier({
      loadModel: loaders[kind],
      // All three models end in a softmax (the fungi bytes are scaled to 0–1).
      outputsAreProbabilities: true,
      // Mushrooms need a much surer answer before one is named.
      ...(kind === 'mushroom' && { minConfidence: MUSHROOM_MIN_CONFIDENCE }),
      onStatus: (status) => scope.postMessage({ type: 'status', model: kind, status }),
    }),
  ]),
) as Record<ModelKind, ReturnType<typeof createClassifier>>;

scope.addEventListener('message', (event) => {
  const request = event.data;
  switch (request.type) {
    case 'init':
      assetsUrl = request.assetsUrl;
      return;
    case 'preload':
      void classifiers[request.model].preload();
      return;
    case 'classify':
      void classifiers[request.model]
        .classify(request)
        .then((response) => scope.postMessage(response));
  }
});
