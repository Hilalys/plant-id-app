import { Button } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import type { Prediction } from '@/lib/model';
import { confidenceWords } from '../identificationText';
import { fullName } from '../plantNames';
import styles from './ResultPage.module.css';

export type NoMatchViewProps = {
  predictions: readonly Prediction[];
  /** What to change when the photo looks dark or blurry; general advice otherwise. */
  tip: string | undefined;
  onScanAnother: () => void;
  onExplore: () => void;
};

/**
 * Scan_no_result: nothing is shown as the answer. The low guesses are
 * still listed, in words, so the person has somewhere to start.
 */
export function NoMatchView({ predictions, tip, onScanAnother, onExplore }: NoMatchViewProps) {
  return (
    <>
      <EmptyState title="We're not sure what this is" largeTitle>
        <p>
          {tip ??
            'We didn’t find a clear match this time. Make sure your photo is sharp, in good light and focused on a single plant.'}
        </p>
        {predictions.length > 0 && (
          <>
            <h3 className={styles.subtitle}>Possible matches, most likely first</h3>
            <ul className={styles.guesses}>
              {predictions.map((prediction) => (
                <li key={prediction.label}>
                  {fullName(prediction.label)}, {confidenceWords(prediction.score).toLowerCase()}
                </li>
              ))}
            </ul>
          </>
        )}
      </EmptyState>
      <div className={styles.actions}>
        <Button fullWidth onClick={onScanAnother}>
          Retake Photo
        </Button>
        <Button variant="secondary" fullWidth onClick={onExplore}>
          Explore Categories
        </Button>
      </div>
    </>
  );
}
