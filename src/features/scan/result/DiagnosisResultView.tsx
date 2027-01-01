import { useState } from 'react';
import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import { Tabs } from '@/design-system/components/Tabs';
import { causeWords, DIAGNOSE_CROPS, severityWords } from '@/data/leafConditions';
import type { Severity } from '@/data/leafConditions';
import { confidenceWords } from '../identificationText';
import { healthScoreText } from './diagnosisOutcome';
import type { Diagnosis } from './diagnosisOutcome';
import styles from './ResultPage.module.css';

export type DiagnosisResultViewProps = {
  diagnosis: Diagnosis;
  photoUrl: string | undefined;
  /** What to change when the photo looks dark or blurry. */
  tip: string | undefined;
  onScanAnother: () => void;
};

const dotClass: Record<Severity, string | undefined> = {
  mild: styles.mild,
  moderate: styles.moderate,
  severe: styles.severe,
};

/** A colored dot and its word: the word carries the meaning, the color adds to it. */
function SeverityDot({ severity }: { severity: Severity }) {
  return <span className={[styles.dot, dotClass[severity]].join(' ')} aria-hidden="true" />;
}

/**
 * Hilal's `Diagnose define` frames: photo, the plant's name, a red or
 * green health score bar with the number of problems, then Issues /
 * Solutions / Rating tabs. One solid button.
 */
export function DiagnosisResultView({
  diagnosis,
  photoUrl,
  tip,
  onScanAnother,
}: DiagnosisResultViewProps) {
  const [tab, setTab] = useState('issues');
  const { crop, verdict, conditions } = diagnosis;

  const issues = (
    <div className={styles.panel}>
      {conditions.length === 0 ? (
        <p className={styles.summary}>No problems found among the ones this check knows.</p>
      ) : (
        <>
          <ul className={styles.issueList}>
            {conditions.map(({ condition }) => (
              <li key={condition.label} className={styles.issue}>
                <SeverityDot severity={condition.severity} />
                {condition.name}
              </li>
            ))}
          </ul>
          {conditions.map(({ condition }) => (
            <section key={condition.label} className={styles.condition}>
              <h3 className={styles.conditionName}>{condition.name}</h3>
              <p className={styles.summary}>{condition.signs}</p>
              <ul className={styles.list}>
                <li>
                  Severity: <SeverityDot severity={condition.severity} />{' '}
                  {severityWords(condition.severity)}
                </li>
                <li>Probable cause: {causeWords(condition.cause).replace('Caused by ', '')}</li>
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );

  const solutions = (
    <div className={styles.panel}>
      {conditions.length === 0 ? (
        <ul className={styles.list}>
          <li>Look at new leaves and the undersides of old ones every week or so.</li>
          <li>Water the soil, not the leaves, so they stay dry.</li>
          <li>If spots or a coating appear, scan a leaf that shows them.</li>
        </ul>
      ) : (
        conditions.map(({ condition }) => (
          <section key={condition.label} className={styles.condition}>
            <h3 className={styles.conditionName}>{condition.name}</h3>
            <ul className={styles.list}>
              {condition.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );

  const rating = (
    <div className={styles.panel}>
      <p className={styles.summary}>
        The health score is how sure the check is, out of 100, that this leaf is healthy.
      </p>
      {conditions.length > 0 && (
        <ul className={styles.list}>
          {conditions.map(({ condition, prediction }) => (
            <li key={condition.label}>
              {condition.name}: {confidenceWords(prediction.score).toLowerCase()} match
            </li>
          ))}
        </ul>
      )}
      <p className={styles.body}>
        This is an example model. It only knows leaves of {DIAGNOSE_CROPS.length} garden crops (
        {DIAGNOSE_CROPS.join(', ')}), so houseplants aren’t among them. On real photos it tells
        healthy from sick right about 6 times in 7, and names the exact problem about a third of the
        time.
      </p>
    </div>
  );

  return (
    <>
      <div className={styles.result}>
        {photoUrl && <img className={styles.photo} src={photoUrl} alt="Your scan" />}
        <h2 className={styles.name}>{crop?.name ?? 'Unknown plant'}</h2>
        {crop && <p className={styles.scientific}>{crop.scientificName}</p>}
        <p className={[styles.healthBar, styles[verdict]].join(' ')}>
          <Icon name="zoom-area" size="field" />
          <span>
            {healthScoreText(diagnosis)}
            <span className="visually-hidden">
              {verdict === 'healthy' ? ', looks healthy' : ', signs of a problem'}
            </span>
          </span>
        </p>
        {tip && <p className={styles.tip}>{tip}</p>}
      </div>

      <Tabs
        label="Diagnosis"
        selectedId={tab}
        onSelectedChange={setTab}
        items={[
          { id: 'issues', label: 'Issues', content: issues },
          { id: 'solutions', label: 'Solutions', content: solutions },
          { id: 'rating', label: 'Rating', content: rating },
        ]}
      />

      <div className={styles.actions}>
        <Button fullWidth onClick={onScanAnother}>
          Retake Photo
        </Button>
      </div>
    </>
  );
}
