import { resultView } from './scanOutcome';
import type { ScanOutcome } from './scanOutcome';

const outcome = (confident: boolean, scores: number[]): ScanOutcome => ({
  photo: new Blob(['x']),
  confident,
  quality: { dark: false, blurry: false },
  predictions: scores.map((score, i) => ({ label: `Plant ${i + 1}`, score })),
});
const params = (query = '') => new URLSearchParams(query);

describe('resultView', () => {
  it('shows one match when the model is sure and nothing comes close', () => {
    expect(resultView(outcome(true, [0.92, 0.05]), params())).toEqual({
      kind: 'match',
      prediction: { label: 'Plant 1', score: 0.92 },
    });
  });

  it('lists the candidates when the top two are close', () => {
    expect(resultView(outcome(true, [0.55, 0.4, 0.05]), params())).toEqual({ kind: 'matches' });
  });

  it('says it is not sure below the threshold', () => {
    expect(resultView(outcome(false, [0.3, 0.2]), params())).toEqual({ kind: 'none' });
    expect(resultView(outcome(true, []), params())).toEqual({ kind: 'none' });
  });

  it('follows the address: the list, or the plant the person picked', () => {
    const sure = outcome(true, [0.92, 0.05]);
    expect(resultView(sure, params('view=matches'))).toEqual({ kind: 'matches' });
    expect(resultView(sure, params('match=Plant+2'))).toEqual({
      kind: 'match',
      prediction: { label: 'Plant 2', score: 0.05 },
    });
    expect(resultView(sure, params('match=Unknown'))).toMatchObject({ kind: 'match' });
  });
});
