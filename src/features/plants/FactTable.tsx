import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './FactTable.module.css';

export type Fact = { name: string; icon: IconName; value: string };

export type FactTableProps = {
  facts: readonly Fact[];
};

/** One card of short facts, each with an icon tile, to read at a glance. */
export function FactTable({ facts }: FactTableProps) {
  return (
    <dl className={styles.table}>
      {facts.map(({ name, icon, value }) => (
        <div key={name} className={styles.row}>
          <dt className={styles.name}>
            <span className={styles.tile}>
              <Icon name={icon} size="row" />
            </span>
            {name}
          </dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
