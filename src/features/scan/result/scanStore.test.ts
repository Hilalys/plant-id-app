import { findScan, saveScan } from './scanStore';
import type { ScanOutcome } from './scanOutcome';

const outcome = (label: string): ScanOutcome => ({
  photo: new Blob(['x']),
  confident: true,
  quality: { dark: false, blurry: false },
  predictions: [{ label, score: 0.9 }],
});

describe('scanStore', () => {
  it('finds a saved scan by the id in history state', () => {
    const scan = outcome('Aloe vera');
    expect(findScan(saveScan(scan))).toBe(scan);
  });

  it('ignores state that does not point to a scan', () => {
    expect(findScan(undefined)).toBeUndefined();
    expect(findScan({ scanId: 'missing' })).toBeUndefined();
    expect(findScan({ scanId: 1 })).toBeUndefined();
  });

  it('keeps only the last five scans', () => {
    const first = saveScan(outcome('first'));
    const refs = Array.from({ length: 5 }, (_, i) => saveScan(outcome(`later ${i}`)));
    expect(findScan(first)).toBeUndefined();
    expect(refs.every((ref) => findScan(ref) !== undefined)).toBe(true);
  });
});
