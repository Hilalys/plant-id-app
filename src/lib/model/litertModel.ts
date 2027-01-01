import { loadAndCompile, Tensor } from '@litertjs/core';
import { fixBatchSize } from './fixBatchSize';
import type { InputSpec, PlantModel } from './types';

export interface LiteRtModelOptions {
  readonly inputSpec: InputSpec;
  /** One name per output, in output order. */
  readonly labels: readonly string[];
  /**
   * `float32`: RGB 0–255 as floats (Iris, PlantVillage).
   * `uint8`: RGB 0–255 as bytes (the full-integer fungi model).
   */
  readonly inputType: 'float32' | 'uint8';
  /**
   * Multiplies each output: the fungi model returns bytes where
   * probability = value / 256. Defaults to 1.
   */
  readonly outputScale?: number;
  /** Used in error messages, e.g. "plant", "mushroom". */
  readonly name: string;
}

/**
 * Compiles a `.tflite` file for the CPU (WebAssembly) and wraps it as a
 * {@link PlantModel}. LiteRT.js must already be loaded with `loadLiteRt`.
 * Runs in the Web Worker (and in Node for tests).
 */
export async function createLiteRtModel(
  modelBytes: Uint8Array,
  options: LiteRtModelOptions,
): Promise<PlantModel> {
  const compiled = await loadAndCompile(fixBatchSize(modelBytes).bytes, { accelerator: 'wasm' });
  const size = options.inputSpec.inputSize;
  const scale = options.outputScale ?? 1;

  return {
    inputSpec: options.inputSpec,
    labels: options.labels,
    async predict(input) {
      const data = options.inputType === 'uint8' ? Uint8Array.from(input) : input;
      const tensor = new Tensor(data, [1, size, size, 3]);
      try {
        const [output, ...rest] = await compiled.run(tensor);
        rest.forEach((extra) => extra.delete());
        if (!output) throw new Error(`The ${options.name} model returned nothing.`);
        const values = output.toTypedArray();
        output.delete();
        if (typeof values[0] === 'bigint') {
          throw new Error(`The ${options.name} model returned no scores.`);
        }
        // Copy (the runtime may reuse its memory on the next run) and scale.
        return Float32Array.from(values as ArrayLike<number>, (value) => value * scale);
      } finally {
        tensor.delete();
      }
    },
  };
}
