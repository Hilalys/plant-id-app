import { Icon } from '@/design-system/components/Icon';
import { isWarning, peopleToxicityLabel, petToxicityLabel } from '@/data/plants';
import type { Plant, Rated, ToxicityLevel } from '@/data/plants';
import styles from './PlantPage.module.css';

export type PlantSafetyProps = {
  plant: Plant;
};

type Row = { who: string; label: string; rating: Rated<ToxicityLevel> };

/**
 * Toxicity for pets and people, on the first tab so it is seen without
 * looking for it. A warning is red with an icon and a label, never color
 * alone, and always says what to do. Never a promise of safety.
 */
export function PlantSafety({ plant }: PlantSafetyProps) {
  const { pets, people } = plant.toxicity;
  const rows: Row[] = [
    { who: 'Pets', label: petToxicityLabel[pets.level], rating: pets },
    { who: 'People', label: peopleToxicityLabel[people.level], rating: people },
  ];

  return (
    <section className={styles.section} aria-labelledby="plant-safety">
      <h3 id="plant-safety" className={styles.sectionTitle}>
        Safety
      </h3>
      <dl className={styles.facts}>
        {rows.map(({ who, label, rating }) => {
          const warning = isWarning(rating.level);
          return (
            <div key={who} className={warning ? styles.warningFact : styles.fact}>
              <dt className={styles.factName}>{who}</dt>
              <dd className={styles.factValue}>
                <strong className={warning ? styles.warningLabel : styles.label}>
                  {warning && <Icon name="warning" size="sm" />}
                  {label}
                </strong>
                <span>{rating.text}</span>
              </dd>
            </div>
          );
        })}
      </dl>
      <p className={styles.note}>
        Based on published toxicity lists. A warning, not a guarantee: any plant can upset a
        sensitive pet or person.
      </p>
    </section>
  );
}
