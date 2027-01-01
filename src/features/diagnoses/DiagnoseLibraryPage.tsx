import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { SearchStatus } from '@/design-system/components/EmptyState';
import { ListRow } from '@/design-system/components/ListRow';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { SearchField } from '@/design-system/components/SearchField';
import { causeWords, conditionId, conditionTitle, leafConditions } from '@/data/leafConditions';
import { leafProblemPhoto } from '@/lib/images';
import styles from './Diagnoses.module.css';

const rows = leafConditions
  .map((condition) => ({
    id: conditionId(condition),
    title: conditionTitle(condition),
    cause: causeWords(condition.cause),
    words: `${condition.name} ${condition.crop} ${condition.signs}`.toLowerCase(),
  }))
  .sort((a, b) => a.title.localeCompare(b.title));

/**
 * `Diagnose`, `Diagnose_list` and `Search_diagnose`: the 26 leaf problems the
 * Diagnose check knows, searchable by name, crop or what the leaf shows.
 */
export function DiagnoseLibraryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = rows.filter((row) =>
    words.every((word) => row.words.includes(word) || row.title.toLowerCase().includes(word)),
  );
  const goBack = () =>
    location.key === 'default' ? navigate('/garden?tab=library') : navigate(-1);

  return (
    <main className={styles.page}>
      <ScreenHeader title="Diagnose" onBack={goBack} />
      <p className={styles.muted}>
        Leaf problems the Diagnose check can spot on 14 garden crops, with their signs and what to
        do.
      </p>
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <SearchField
          label="Search leaf problems"
          placeholder="Search diagnose"
          value={query}
          onValueChange={setQuery}
        />
      </form>
      <SearchStatus none={shown.length === 0} picture="leaf">
        {words.length === 0
          ? `${rows.length} leaf problems, A to Z`
          : shown.length === 0
            ? `No leaf problems match “${query.trim()}”.`
            : `${shown.length === 1 ? '1 leaf problem matches' : `${shown.length} leaf problems match`} “${query.trim()}”`}
      </SearchStatus>
      {shown.length > 0 && (
        <ul className={styles.list} aria-label="Leaf problems">
          {shown.map((row) => (
            <li key={row.id}>
              <ListRow
                to={`/diagnoses/${row.id}`}
                title={row.title}
                subtitle={row.cause}
                imageSrc={leafProblemPhoto(row.id)}
              />
            </li>
          ))}
        </ul>
      )}
      <ButtonLink to="/scan?mode=diagnose" fullWidth>
        Check a leaf
      </ButtonLink>
    </main>
  );
}
