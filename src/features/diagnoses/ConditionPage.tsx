import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { Chip } from '@/design-system/components/Chip';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { Tabs } from '@/design-system/components/Tabs';
import {
  causeWords,
  conditionId,
  conditionTitle,
  getCondition,
  severityWords,
} from '@/data/leafConditions';
import { leafProblemPhoto } from '@/lib/images';
import { conditionOverview } from './conditionText';
import styles from './Diagnoses.module.css';

/**
 * `Diagnose define` (Abiotic Disease frame): picture, name, then Overview /
 * Symptoms / Treatments for one of the 26 leaf problems. Treatments
 * are things anyone can do, never sprays or doses.
 */
export function ConditionPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState('overview');
  const condition = getCondition(id);
  const goBack = () => (location.key === 'default' ? navigate('/diagnoses') : navigate(-1));

  if (!condition) {
    return (
      <main className={styles.page}>
        <ScreenHeader title="Problem not found" onBack={goBack} />
        <EmptyState picture="leaf">
          <p>We don’t have notes on this leaf problem.</p>
          <ButtonLink to="/diagnoses">See all leaf problems</ButtonLink>
        </EmptyState>
      </main>
    );
  }
  const title = conditionTitle(condition);

  return (
    <main className={styles.page}>
      <ScreenHeader title={title} onBack={goBack} />
      <figure className={styles.figure}>
        <img
          src={leafProblemPhoto(conditionId(condition))}
          alt={`A leaf with ${condition.name.toLowerCase()}`}
          className={styles.hero}
        />
        <figcaption>
          <a
            href="https://github.com/spMohanty/PlantVillage-Dataset"
            className={styles.credit}
            target="_blank"
            rel="noreferrer"
          >
            Photo: PlantVillage, CC BY-SA 3.0
            <span className="visually-hidden"> (opens GitHub in a new tab)</span>
          </a>
        </figcaption>
      </figure>
      <div>
        <h2 className={styles.name}>{title}</h2>
        <p className={styles.muted}>{causeWords(condition.cause)}</p>
      </div>
      <ul className={styles.chips} aria-label="At a glance">
        <li>
          <Chip icon="leaf">{condition.crop}</Chip>
        </li>
        <li>
          <Chip icon="warning">{`${severityWords(condition.severity)} problem`}</Chip>
        </li>
      </ul>
      <Tabs
        label="About this problem"
        selectedId={tab}
        onSelectedChange={setTab}
        items={[
          {
            id: 'overview',
            label: 'Overview',
            content: (
              <div className={styles.text}>
                {conditionOverview(condition).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ),
          },
          {
            id: 'symptoms',
            label: 'Symptoms',
            content: (
              <div className={styles.text}>
                <p>{condition.signs}</p>
                <p className={styles.muted}>
                  Other problems can look alike. Check several leaves, and the undersides too.
                </p>
              </div>
            ),
          },
          {
            id: 'treatments',
            label: 'Treatments',
            content: (
              <div className={styles.text}>
                <ol className={styles.steps}>
                  {condition.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            ),
          },
        ]}
      />
      <ButtonLink to="/scan?mode=diagnose" fullWidth>
        Check a leaf
      </ButtonLink>
    </main>
  );
}
