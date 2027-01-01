import { ListRow } from '@/design-system/components/ListRow';
import { dangerLabel, mushroomPhoto } from '@/data/mushrooms';
import type { Mushroom } from '@/data/mushrooms';
import styles from './Mushroom.module.css';

export type LookAlikesProps = {
  /** Shown as the list's heading. */
  title: string;
  /** One line under the heading. */
  lead?: string;
  mushrooms: readonly Mushroom[];
  /** Heading level inside the screen. */
  level?: 2 | 3;
};

/**
 * Mushrooms that are mixed up with this one, dangerous ones first.
 * Each row says how dangerous it is in words and opens its page.
 */
export function LookAlikes({ title, lead, mushrooms, level = 2 }: LookAlikesProps) {
  const Heading = level === 2 ? 'h2' : 'h3';
  const id = `look-alikes-${level}`;
  return (
    <section className={styles.section} aria-labelledby={id}>
      <Heading id={id} className={styles.sectionTitle}>
        {title}
      </Heading>
      {lead && <p className={styles.lead}>{lead}</p>}
      <ul className={styles.rows}>
        {mushrooms.map((mushroom) => (
          <li key={mushroom.id}>
            <ListRow
              to={`/mushrooms/${mushroom.id}`}
              title={mushroom.commonName}
              subtitle={[mushroom.scientificName, dangerLabel[mushroom.danger]]
                .filter(Boolean)
                .join(' · ')}
              imageSrc={mushroomPhoto(mushroom)?.src}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
