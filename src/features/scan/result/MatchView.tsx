import { useState } from 'react';
import { Button, ButtonLink } from '@/design-system/components/Button';
import { Chip } from '@/design-system/components/Chip';
import { IconButton } from '@/design-system/components/IconButton';
import type { Prediction } from '@/lib/model';
import { confidenceWords } from '../identificationText';
import { nameMatch } from '../plantNames';
import { AddToGarden } from '@/features/plants/AddToGarden';
import { ReferencePhoto } from './ReferencePhoto';
import styles from './ResultPage.module.css';

export type MatchViewProps = {
  prediction: Prediction;
  photoUrl: string | undefined;
  /** The scan's photo, kept if a plant without notes is added to the Garden. */
  photo: Blob;
  /** How to get a surer answer, when the photo or the score calls for it. */
  tip: string | undefined;
  /** Shows "See other matches" and "Not my plant". */
  onShowMatches: (() => void) | undefined;
  onScanAnother: () => void;
};

/**
 * Scan_result - plant: the photo, "Is it true?", the name and how sure the
 * model is, in words. When we know the plant: its common name, a short
 * description and a reference photo to compare with. Add to Garden is
 * the solid button, also for plants we have no notes on.
 */
export function MatchView({
  prediction,
  photoUrl,
  photo,
  tip,
  onShowMatches,
  onScanAnother,
}: MatchViewProps) {
  const [confirmed, setConfirmed] = useState(false);
  const { name, scientificName, plant } = nameMatch(prediction.label);

  return (
    <>
      <div className={styles.result}>
        {photoUrl && <img className={styles.photo} src={photoUrl} alt="Your scan" />}
        <div className={styles.feedback} role="group" aria-labelledby="is-it-true">
          {onShowMatches && (
            <IconButton
              icon="thumb-up"
              label="No, not my plant"
              variant="reject"
              onClick={onShowMatches}
            />
          )}
          <span id="is-it-true" className={styles.question}>
            Is it true?
          </span>
          <IconButton
            icon="thumb-up"
            label="Yes, that's my plant"
            variant="confirm"
            pressed={confirmed}
            onClick={() => setConfirmed((value) => !value)}
          />
        </div>
        <p className={styles.thanks} role="status">
          {confirmed ? 'Thanks for checking. Your answer stays on this device.' : ''}
        </p>

        <h2 className={styles.name}>{name}</h2>
        {scientificName && <p className={styles.scientific}>{scientificName}</p>}
        <Chip className={styles.chip}>{`${confidenceWords(prediction.score)} match`}</Chip>
        {plant && <p className={styles.summary}>{plant.summary}</p>}
        <p className={styles.body}>
          {plant
            ? 'The model can be wrong, so compare the leaves before you trust it.'
            : 'The model can be wrong, so compare the leaves with photos before you trust it. We don’t have care notes for this plant yet.'}
        </p>
        {tip && <p className={styles.tip}>{tip}</p>}
        {plant && <ReferencePhoto plant={plant} />}
      </div>

      <div className={styles.actions}>
        {plant ? (
          <AddToGarden id={plant.id} name={plant.commonName} />
        ) : (
          <AddToGarden id={prediction.label} name={name} kind="scan" photo={photo} />
        )}
        {plant ? (
          <ButtonLink to={`/plants/${plant.id}`} variant="secondary" fullWidth>
            See Details
          </ButtonLink>
        ) : (
          onShowMatches && (
            <Button variant="secondary" fullWidth onClick={onShowMatches}>
              See other matches
            </Button>
          )
        )}
        <Button variant="text" fullWidth onClick={onScanAnother}>
          Retake Photo
        </Button>
      </div>
    </>
  );
}
