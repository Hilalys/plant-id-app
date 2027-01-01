import { useState } from 'react';
import { Chip } from '@/design-system/components/Chip';
import { FilterChip } from '@/design-system/components/FilterChip';
import { SearchField } from '@/design-system/components/SearchField';
import { Tabs } from '@/design-system/components/Tabs';
import { Toggle } from '@/design-system/components/Toggle';
import styles from './Preview.module.css';

const categories = ['Herbs', 'Ferns', 'Flowering Plants', 'Shrubs'] as const;

const plantTabs = [
  {
    id: 'overview',
    label: 'Overview',
    content: <p>A short description of the plant goes here.</p>,
  },
  { id: 'care', label: 'Care', content: <p>Light, water and humidity, in short groups.</p> },
  { id: 'details', label: 'Details', content: <p>Scientific name, family and toxicity.</p> },
];

/**
 * Inputs and selection on the /components gallery.
 */
export function InputsPreview() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<ReadonlySet<string>>(new Set(['Herbs']));
  const [tab, setTab] = useState('overview');
  const [download, setDownload] = useState(false);

  function setFilter(name: string, on: boolean) {
    setFilters((current) => {
      const next = new Set(current);
      if (on) next.add(name);
      else next.delete(name);
      return next;
    });
  }

  return (
    <>
      <section className={styles.section} aria-labelledby="search-heading">
        <h2 id="search-heading" className={styles.heading}>
          Search field
        </h2>
        <form role="search" onSubmit={(event) => event.preventDefault()}>
          <SearchField
            label="Search plants"
            placeholder="Search in Garden"
            value={query}
            onValueChange={setQuery}
          />
        </form>
      </section>

      <section className={styles.section} aria-labelledby="chips-heading">
        <h2 id="chips-heading" className={styles.heading}>
          Chips
        </h2>
        <ul className={styles.chips} aria-label="About this plant">
          <li>
            <Chip icon="leaf">Easy to care</Chip>
          </li>
          <li>
            <Chip icon="light">Bright indirect light</Chip>
          </li>
          <li>
            <Chip icon="water">Low water</Chip>
          </li>
          <li>
            <Chip tone="warning">Toxic to pets</Chip>
          </li>
        </ul>
        <div className={styles.chips} role="group" aria-label="Filter by category">
          {categories.map((name) => (
            <FilterChip
              key={name}
              selected={filters.has(name)}
              onSelectedChange={(on) => setFilter(name, on)}
            >
              {name}
            </FilterChip>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="tabs-heading">
        <h2 id="tabs-heading" className={styles.heading}>
          Tabs
        </h2>
        <Tabs
          label="Plant information"
          items={plantTabs}
          selectedId={tab}
          onSelectedChange={setTab}
        />
      </section>

      <section className={styles.section} aria-labelledby="toggle-heading">
        <h2 id="toggle-heading" className={styles.heading}>
          Toggle
        </h2>
        <Toggle label="Download all to library" checked={download} onCheckedChange={setDownload} />
      </section>
    </>
  );
}
