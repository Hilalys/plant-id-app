import type { ScanOutcome } from '@/features/scan/result/scanOutcome';
import type { ScanRecord } from '@/lib/storage';
import { filterHistory, historyEntry, historyRow, scanDate } from './scanHistory';

const quality = { dark: false, blurry: false };

function outcome(predictions: ScanOutcome['predictions'], confident = true): ScanOutcome {
  return { photo: new Blob(), predictions, confident, quality };
}

describe('scan history entries', () => {
  it('keeps the best answer of a sure or close scan, and nothing for "not sure"', () => {
    const sure = outcome([{ label: 'Aloe vera', score: 0.9 }]);
    const close = outcome([
      { label: 'Aloe vera', score: 0.5 },
      { label: 'Haworthia', score: 0.4 },
    ]);
    expect(historyEntry(sure)).toEqual({ label: 'Aloe vera', score: 0.9 });
    expect(historyEntry(close)).toEqual({ label: 'Aloe vera', score: 0.5 });
    expect(historyEntry(outcome([{ label: 'Aloe vera', score: 0.3 }], false))).toEqual({});
  });

  it('names rows with our common names and finds them by any name', () => {
    const scans: ScanRecord[] = [
      { id: '1', scannedAt: 0, label: 'Epipremnum aureum', score: 0.75 },
      { id: '2', scannedAt: 0, label: 'Some rare fern' },
      { id: '3', scannedAt: 0 },
    ];
    const rows = scans.map(historyRow);
    expect(rows.map((row) => [row.title, row.href])).toEqual([
      ['Golden pothos', '/plants/epipremnum-aureum'],
      ['Some rare fern', undefined],
      ['Not sure', undefined],
    ]);
    expect(rows[0]?.detail).toMatch(/^Likely match · /);
    expect(filterHistory(rows, 'pothos golden').map((row) => row.scan.id)).toEqual(['1']);
    expect(filterHistory(rows, '  ').length).toBe(3);
    expect(filterHistory(rows, 'not').map((row) => row.scan.id)).toEqual(['3']);
  });

  it('keeps mushroom scans apart: their own names, pages and "Possible" at most', () => {
    const photo = new Blob(['x']);
    const quality = { dark: false, blurry: false };
    const named = {
      photo,
      quality,
      mode: 'mushroom' as const,
      confident: true,
      predictions: [{ label: 'Amanita phalloides (Deathcap)', score: 0.95 }],
    };
    expect(historyEntry(named)).toEqual({
      subject: 'mushroom',
      label: 'Amanita phalloides (Deathcap)',
      score: 0.95,
    });
    expect(historyEntry({ ...named, confident: false })).toEqual({ subject: 'mushroom' });

    const rows = [
      { id: '1', scannedAt: 0, subject: 'mushroom' as const, ...named.predictions[0] },
      {
        id: '2',
        scannedAt: 0,
        subject: 'mushroom' as const,
        label: 'Trametes versicolor (turkey-tail)',
        score: 0.9,
      },
    ].map(historyRow);
    expect(rows.map((row) => [row.title, row.href])).toEqual([
      ['Death cap', '/mushrooms/amanita-phalloides'],
      ['Turkey-tail', undefined],
    ]);
    expect(rows[0]?.detail).toMatch(/^Possible match · /);
    expect(filterHistory(rows, 'mushroom')).toHaveLength(2);
  });

  it('shows the year only for scans from another year', () => {
    const now = new Date(2026, 11, 17, 12).getTime();
    expect(scanDate(new Date(2026, 0, 2, 9, 5).getTime(), now)).not.toMatch(/2026/);
    expect(scanDate(new Date(2025, 0, 2).getTime(), now)).toMatch(/2025/);
  });

  it('keeps Diagnose scans with the plant and its health score', () => {
    const outcome = {
      photo: new Blob(['x']),
      quality: { dark: false, blurry: false },
      mode: 'diagnose' as const,
      confident: true,
      predictions: [
        { label: 'Tomato___Early_blight', score: 0.8 },
        { label: 'Tomato___healthy', score: 0.2 },
      ],
    };
    expect(historyEntry(outcome)).toEqual({
      subject: 'diagnosis',
      label: 'Tomato___Early_blight',
      score: 0.2,
    });
    const rows = [
      {
        id: '1',
        scannedAt: 0,
        subject: 'diagnosis' as const,
        label: 'Tomato___Early_blight',
        score: 0.2,
      },
      { id: '2', scannedAt: 0, subject: 'diagnosis' as const, label: 'Grape___healthy' },
    ].map(historyRow);
    expect(rows.map((row) => row.title)).toEqual(['Tomato', 'Grape']);
    expect(rows[0]?.detail).toMatch(/^Health score 20 · /);
    expect(rows[1]?.detail).toMatch(/^Health check · /);
    expect(filterHistory(rows, 'tomato')).toHaveLength(1);
  });
});
