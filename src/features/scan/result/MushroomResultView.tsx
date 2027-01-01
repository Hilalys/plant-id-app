import { useState } from 'react';
import { Button, ButtonLink } from '@/design-system/components/Button';
import { Chip } from '@/design-system/components/Chip';
import { EmptyState } from '@/design-system/components/EmptyState';
import { IconButton } from '@/design-system/components/IconButton';
import { commonDeadlyMushrooms, lookAlikesOf, mushroomName } from '@/data/mushrooms';
import type { Prediction } from '@/lib/model';
import { BadgedPhoto } from '@/features/mushrooms/BadgedPhoto';
import { LookAlikeLine } from '@/features/mushrooms/LookAlikeLine';
import { LookAlikes } from '@/features/mushrooms/LookAlikes';
import { MushroomChips } from '@/features/mushrooms/MushroomChips';
import { AddToGarden } from '@/features/plants/AddToGarden';
import { MushroomWarning } from '@/features/mushrooms/MushroomWarning';
import { MUSHROOM_MATCH_WORDS } from './mushroomOutcome';
import styles from './ResultPage.module.css';

export type MushroomResultViewProps = {
  /** The model's answer, or undefined when it wasn't sure enough to name one. */
  prediction: Prediction | undefined;
  photoUrl: string | undefined;
  /** What to change when the photo looks dark or blurry. */
  tip: string | undefined;
  onScanAnother: () => void;
};

/**
 * Scan_result - plant (mushroom), as in Hilal's frame: one card with the
 * warning, the photo and its danger badge, "Is it true?", the name, chips
 * and description, then See Details and Retake Photo. Safety
 * rules: the answer only above 80% and only as "Possible", toxic look-alikes
 * named, and nothing named at all when the model isn't sure.
 */
export function MushroomResultView({
  prediction,
  photoUrl,
  tip,
  onScanAnother,
}: MushroomResultViewProps) {
  const [answer, setAnswer] = useState<'yes' | 'no' | undefined>(undefined);

  if (!prediction) {
    return (
      <>
        <MushroomWarning />
        <EmptyState picture="mushroom" title="We're not sure what this is" largeTitle>
          <p>
            {tip ??
              'The mushroom model only names a mushroom when it’s quite sure, and it wasn’t this time. Try a sharp photo that shows the cap, the underside and the stem.'}
          </p>
        </EmptyState>
        <LookAlikes
          title="Deadly mushrooms to know"
          lead="They look like many ordinary mushrooms."
          mushrooms={commonDeadlyMushrooms()}
        />
        <div className={styles.actions}>
          <Button fullWidth onClick={onScanAnother}>
            Retake Photo
          </Button>
        </div>
      </>
    );
  }

  const { name, scientificName, mushroom } = mushroomName(prediction.label);
  const thanks =
    answer === 'yes'
      ? 'Thanks for checking. Your answer stays on this device.'
      : answer === 'no'
        ? 'Then treat it as an unknown mushroom.'
        : '';
  const photo = photoUrl && <img className={styles.photo} src={photoUrl} alt="Your scan" />;

  return (
    <div className={styles.result}>
      <MushroomWarning />
      {mushroom ? <BadgedPhoto danger={mushroom.danger}>{photo}</BadgedPhoto> : photo}
      <div className={styles.feedback} role="group" aria-labelledby="is-it-true">
        <IconButton
          icon="thumb-up"
          label="No, not my mushroom"
          variant="reject"
          pressed={answer === 'no'}
          onClick={() => setAnswer(answer === 'no' ? undefined : 'no')}
        />
        <span id="is-it-true" className={styles.question}>
          Is it true?
        </span>
        <IconButton
          icon="thumb-up"
          label="Yes, that's my mushroom"
          variant="confirm"
          pressed={answer === 'yes'}
          onClick={() => setAnswer(answer === 'yes' ? undefined : 'yes')}
        />
      </div>
      <p className={styles.thanks} role="status">
        {thanks}
      </p>

      <h2 className={styles.name}>{name}</h2>
      <p className={styles.scientific}>{scientificName}</p>
      {mushroom ? (
        <MushroomChips mushroom={mushroom} lead={MUSHROOM_MATCH_WORDS} />
      ) : (
        <Chip className={styles.chip}>{MUSHROOM_MATCH_WORDS}</Chip>
      )}
      {mushroom && <p className={styles.summary}>{mushroom.summary}</p>}
      <p className={styles.body}>
        On real photos this model names the right mushroom only about a third of the time, so this
        is a starting point, not an answer.
      </p>
      {tip && <p className={styles.tip}>{tip}</p>}
      {mushroom ? (
        <LookAlikeLine
          label={mushroom.danger === 'not-listed' ? 'Dangerous look-alikes' : 'Often mixed up with'}
          mushrooms={lookAlikesOf(mushroom)}
        />
      ) : (
        <LookAlikeLine
          label="We have no notes on this one. Deadly mushrooms that look like many others"
          mushrooms={commonDeadlyMushrooms()}
        />
      )}

      <div className={styles.mushroomActions}>
        {mushroom && (
          <ButtonLink to={`/mushrooms/${mushroom.id}`} fullWidth>
            See Details
          </ButtonLink>
        )}
        {mushroom && (
          <AddToGarden
            id={mushroom.id}
            name={mushroom.commonName}
            kind="mushroom"
            variant="secondary"
          />
        )}
        <Button variant={mushroom ? 'text' : 'primary'} fullWidth onClick={onScanAnother}>
          Retake Photo
        </Button>
      </div>
    </div>
  );
}
