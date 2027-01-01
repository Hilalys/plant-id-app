import { Button } from '@/design-system/components/Button';
import { ListRow } from '@/design-system/components/ListRow';
import type { Prediction } from '@/lib/model';
import { plantPhoto } from '@/data/plants';
import { confidenceWords } from '../identificationText';
import { nameMatch } from '../plantNames';
import type { ScanOutcome } from './scanOutcome';
import styles from './ResultPage.module.css';

export type MatchesViewProps = {
  outcome: ScanOutcome;
  /** History state of this result, passed on so a picked match keeps its scan. */
  scanRef: unknown;
  /** What to change when the photo looks dark or blurry. */
  tip: string | undefined;
  onScanAnother: () => void;
  onExplore: () => void;
};

const pickLink = (prediction: Prediction) =>
  `?${new URLSearchParams({ match: prediction.label }).toString()}`;

/**
 * Scan_result_multiple: the plants the model can't tell apart, most likely
 * first. Choosing one opens its result; Back returns to this list.
 */
export function MatchesView({ outcome, scanRef, tip, onScanAnother, onExplore }: MatchesViewProps) {
  return (
    <>
      <p className={styles.lead}>
        These plants look alike to the model. Choose the one that matches yours.
      </p>
      {tip && <p className={styles.tip}>{tip}</p>}
      <ul className={styles.rows}>
        {outcome.predictions.map((prediction) => {
          const { name, scientificName, plant } = nameMatch(prediction.label);
          const likelihood = `${confidenceWords(prediction.score)} match`;
          return (
            <li key={prediction.label}>
              <ListRow
                to={pickLink(prediction)}
                state={scanRef}
                title={name}
                subtitle={scientificName ? `${scientificName} · ${likelihood}` : likelihood}
                imageSrc={plant && plantPhoto(plant)?.src}
              />
            </li>
          );
        })}
      </ul>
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
