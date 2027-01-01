import { Card } from '@/design-system/components/Card';
import { ListRow } from '@/design-system/components/ListRow';
import { TabBar } from '@/design-system/components/TabBar';
import type { TabBarProps } from '@/design-system/components/TabBar';
import styles from './Preview.module.css';

const tabs: TabBarProps['items'] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/hub', label: 'Hub', icon: 'hub' },
  { to: '/garden', label: 'Garden', icon: 'garden' },
  { to: '/ai', label: 'AI Bot', icon: 'ai' },
];

/** Card, list rows and the tab bar. The screen header is at the top of this page. */
export function LayoutPreview() {
  return (
    <>
      <section className={styles.section} aria-labelledby="card-heading">
        <h2 id="card-heading" className={styles.heading}>
          Card
        </h2>
        <Card>
          <p>Water most houseplants when the top few centimeters of soil feel dry.</p>
        </Card>
      </section>

      <section className={styles.section} aria-labelledby="rows-heading">
        <h2 id="rows-heading" className={styles.heading}>
          List rows
        </h2>
        <ul className={styles.stack} aria-label="Sample plants">
          <li>
            <ListRow to="/plants/oleander" title="Oleander" subtitle="Nerium oleander" />
          </li>
          <li>
            <ListRow
              to="/plants/bird-of-paradise"
              title="Bird of Paradise"
              subtitle="Strelitzia reginae"
            />
          </li>
        </ul>
        <p className={styles.note}>Rows without a photo show a leaf.</p>
      </section>

      <section className={styles.section} aria-labelledby="tabbar-heading">
        <h2 id="tabbar-heading" className={styles.heading}>
          Tab bar
        </h2>
        <div className={styles.tabBarFrame}>
          <TabBar items={tabs} scan={{ to: '/scan', label: 'Scan' }} label="Sample tab bar" />
        </div>
      </section>
    </>
  );
}
