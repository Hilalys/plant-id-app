import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { EmptyState, SearchStatus } from '@/design-system/components/EmptyState';
import { Icon } from '@/design-system/components/Icon';
import { ListRow } from '@/design-system/components/ListRow';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { SearchField } from '@/design-system/components/SearchField';
import { Tabs } from '@/design-system/components/Tabs';
import { CareTools } from '@/features/home/CareTools';
import { DownloadToggle } from '@/features/library/DownloadToggle';
import { figmaImage } from '@/lib/images';
import { DiagnosesTab } from './DiagnosesTab';
import { gardenCount, gardenItem } from './gardenItem';
import { GardenRow } from './GardenRow';
import { ShareGarden } from './ShareGarden';
import { useGarden } from './useGarden';
import styles from './GardenPage.module.css';

const TABS = ['all', 'plants', 'diagnoses', 'library'] as const;
type GardenTab = (typeof TABS)[number];
const isTab = (value: string | null): value is GardenTab =>
  value !== null && (TABS as readonly string[]).includes(value);

/**
 * Garden (`421:41037` empty, `421:41180` list) with Figma's All / Plants /
 * Diagnoses / Library tabs. All has the
 * care tools, the invite and your plants; Plants the plants with a way to
 * find more; Diagnoses your leaf checks; Library the leaf problems and
 * categories. Renaming and removing a plant is on its own page.
 * The open tab is kept in the address (?tab=plants).
 */
export function GardenPage() {
  const garden = useGarden();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get('tab');
  const tab: GardenTab = isTab(tabParam) ? tabParam : 'all';
  const [query, setQuery] = useState('');

  const allRows =
    garden.status === 'ready' ? garden.entries.flatMap((entry) => gardenItem(entry) ?? []) : [];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const rows = allRows.filter(({ entry, commonName, scientificName }) => {
    const text = `${entry.nickname ?? ''} ${commonName} ${scientificName}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  const plants = (
    <div className={styles.garden}>
      {garden.status === 'loading' && (
        <p className={styles.lead} role="status">
          Opening your Garden…
        </p>
      )}

      {garden.status === 'unavailable' && (
        <Card className={styles.message}>
          <p>
            This browser isn&apos;t letting the app save on this device, so the Garden can&apos;t
            open. Private browsing often blocks it; a regular window should work.
          </p>
        </Card>
      )}

      {garden.status === 'ready' && allRows.length === 0 && (
        <EmptyState title="Your Garden is empty">
          <p>
            Scan a plant, then add it to your Garden to keep its care notes close. Your Garden stays
            on this device.
          </p>
          <ButtonLink to="/scan">Scan a plant</ButtonLink>
        </EmptyState>
      )}

      {allRows.length > 0 && rows.length === 0 && (
        <SearchStatus none>No plants in your Garden match “{query.trim()}”.</SearchStatus>
      )}

      {rows.length > 0 && (
        <>
          <p className="visually-hidden">{gardenCount(rows)}</p>
          <ul className={styles.rows} aria-label="Your plants">
            {rows.map((item) => (
              <li key={item.entry.id}>
                <GardenRow item={item} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );

  const downloadToggle = allRows.length > 0 && (
    <DownloadToggle photos={allRows.flatMap((row) => row.photoSrc ?? [])} />
  );

  const tabs = [
    {
      id: 'all',
      label: 'All',
      content: tab === 'all' && (
        <div className={styles.garden}>
          <CareTools headingId="garden-tools" />
          <ShareGarden
            plantNames={allRows.map(({ entry, commonName }) => entry.nickname ?? commonName)}
          />
          <section aria-labelledby="garden-added-all">
            <h2 id="garden-added-all" className={styles.sectionTitle}>
              Added Plants
            </h2>
            {downloadToggle}
            {plants}
          </section>
        </div>
      ),
    },
    {
      id: 'plants',
      label: 'Plants',
      content: tab === 'plants' && (
        <div className={styles.garden}>
          {/* Only with plants listed: an empty Garden's one solid action is Scan a plant. */}
          {allRows.length > 0 && (
            <Link to="/categories" className={styles.banner}>
              <Icon name="wand" />
              <span className={styles.bannerText}>Find perfect plant for you!</span>
              <Icon name="chevron-right" size="row" />
            </Link>
          )}
          <section aria-labelledby="garden-added-plants">
            <h2 id="garden-added-plants" className={styles.sectionTitle}>
              Added Plants
            </h2>
            {downloadToggle}
            {plants}
          </section>
        </div>
      ),
    },
    { id: 'diagnoses', label: 'Diagnoses', content: tab === 'diagnoses' && <DiagnosesTab /> },
    {
      id: 'library',
      label: 'Library',
      content: tab === 'library' && (
        <ul className={styles.rows} aria-label="Library">
          <li>
            <ListRow
              to="/diagnoses"
              title="Leaf problems"
              subtitle="26 problems the Diagnose check knows"
              imageSrc={figmaImage('categories/diseases')}
            />
          </li>
          <li>
            <ListRow
              to="/categories"
              title="Plant & Mushroom Categories"
              subtitle="Eleven categories, from cacti to trees"
              imageSrc={figmaImage('home/categories-card')}
            />
          </li>
          <li>
            <ListRow
              to="/history"
              title="Scan History"
              subtitle="Your last 50 scans"
              imageSrc={figmaImage('onboarding/onboarding-1')}
            />
          </li>
        </ul>
      ),
    },
  ];

  return (
    <div className={styles.garden}>
      <ScreenHeader title="Garden" />
      <div className={styles.toolbar}>
        <form role="search" className={styles.search} onSubmit={(event) => event.preventDefault()}>
          <SearchField
            label="Search in Garden"
            placeholder="Search in Garden"
            value={query}
            onValueChange={setQuery}
          />
        </form>
        <Link to="/search" className={styles.addLink}>
          <Icon name="add-circle" size="row" />
          Add
        </Link>
      </div>
      <Tabs
        label="Garden sections"
        items={tabs}
        selectedId={tab}
        onSelectedChange={(id) => setParams(id === 'all' ? {} : { tab: id }, { replace: true })}
      />
    </div>
  );
}
