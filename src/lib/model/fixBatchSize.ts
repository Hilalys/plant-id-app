/**
 * The Iris model's tensors have a fixed size (batch of 1) but also carry an
 * optional `shape_signature` that says "any batch size" (-1). LiteRT.js only
 * accepts inputs whose shape matches the signature exactly, so it refuses
 * every input. This sets the batch size in those signatures to 1, in memory,
 * leaving the published file untouched.
 *
 * It walks the `.tflite` FlatBuffer just far enough:
 * Model.subgraphs[] → SubGraph.tensors[] → Tensor.shape_signature (field 7).
 * Values change in place, so offsets and sizes stay valid.
 */

const MODEL_SUBGRAPHS = 2;
const SUBGRAPH_TENSORS = 0;
const TENSOR_SHAPE_SIGNATURE = 7;

/** Returns a patched copy and how many tensors were changed. */
export function fixBatchSize(model: Uint8Array): { bytes: Uint8Array; changed: number } {
  const bytes = new Uint8Array(model);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  const deref = (offset: number) => offset + view.getUint32(offset, true);
  const field = (table: number, index: number): number | undefined => {
    const vtable = table - view.getInt32(table, true);
    const entry = 4 + index * 2;
    if (entry >= view.getUint16(vtable, true)) return undefined;
    const offset = view.getUint16(vtable + entry, true);
    return offset === 0 ? undefined : table + offset;
  };
  const vector = (fieldOffset: number) => {
    const start = deref(fieldOffset);
    return { length: view.getUint32(start, true), first: start + 4 };
  };

  let changed = 0;
  const subgraphsField = field(deref(0), MODEL_SUBGRAPHS);
  if (subgraphsField === undefined) return { bytes, changed };

  const subgraphs = vector(subgraphsField);
  for (let s = 0; s < subgraphs.length; s++) {
    const tensorsField = field(deref(subgraphs.first + s * 4), SUBGRAPH_TENSORS);
    if (tensorsField === undefined) continue;
    const tensors = vector(tensorsField);
    for (let t = 0; t < tensors.length; t++) {
      const signatureField = field(deref(tensors.first + t * 4), TENSOR_SHAPE_SIGNATURE);
      if (signatureField === undefined) continue;
      const signature = vector(signatureField);
      if (signature.length > 0 && view.getInt32(signature.first, true) === -1) {
        view.setInt32(signature.first, 1, true);
        changed++;
      }
    }
  }
  return { bytes, changed };
}
