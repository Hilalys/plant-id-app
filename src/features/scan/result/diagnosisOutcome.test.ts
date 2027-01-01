import type { Prediction } from '@/lib/model';
import {
  diagnose,
  diagnosisCardText,
  diagnosisHistory,
  healthScoreText,
  MAX_CONDITIONS,
} from './diagnosisOutcome';
import type { ScanOutcome } from './scanOutcome';

const p = (label: string, score: number): Prediction => ({ label, score });

const sickLeaf = [
  p('Tomato___Early_blight', 0.4),
  p('Tomato___Target_Spot', 0.2),
  p('Potato___Early_blight', 0.12),
  p('Tomato___Septoria_leaf_spot', 0.11),
  p('Tomato___Leaf_Mold', 0.1),
  p('Tomato___healthy', 0.05),
  p('Tomato___Bacterial_spot', 0.02),
];

const outcome = (predictions: Prediction[]): ScanOutcome => ({
  photo: new Blob(['x']),
  mode: 'diagnose',
  confident: true,
  quality: { dark: false, blurry: false },
  predictions,
});

describe('diagnose', () => {
  it('scores health out of 100 from every healthy label together', () => {
    const result = diagnose(sickLeaf);
    expect(result.healthScore).toBe(5);
    expect(result.verdict).toBe('sick');
    const healthy = diagnose([
      p('Apple___healthy', 0.4),
      p('Cherry_(including_sour)___healthy', 0.35),
      p('Apple___Apple_scab', 0.25),
    ]);
    expect(healthy.healthScore).toBe(75);
    expect(healthy.verdict).toBe('healthy');
  });

  it('names the likeliest crop by all its labels together', () => {
    expect(diagnose(sickLeaf).crop).toEqual({
      name: 'Tomato',
      scientificName: 'Solanum lycopersicum',
    });
    expect(diagnose([]).crop).toBeUndefined();
  });

  it('lists the likeliest problems from 10% up, at most four, even on a healthy leaf', () => {
    expect(diagnose(sickLeaf).conditions.map((c) => c.prediction.label)).toEqual([
      'Tomato___Early_blight',
      'Tomato___Target_Spot',
      'Potato___Early_blight',
      'Tomato___Septoria_leaf_spot',
    ]);
    expect(diagnose(sickLeaf).conditions).toHaveLength(MAX_CONDITIONS);
    const mostlyHealthy = diagnose([p('Grape___healthy', 0.82), p('Grape___Black_rot', 0.18)]);
    expect(healthScoreText(mostlyHealthy)).toBe('Health score 82 (1 Problem)');
  });

  it('words the scan card like the frame', () => {
    expect(diagnosisCardText(outcome(sickLeaf))).toEqual({
      title: 'Tomato',
      detail: 'Health score 5 (4 Problems)',
    });
  });

  it('keeps the crop’s likeliest label and the score for history', () => {
    expect(diagnosisHistory(sickLeaf)).toEqual({ label: 'Tomato___Early_blight', score: 0.05 });
    expect(diagnosisHistory([])).toBeUndefined();
  });
});
