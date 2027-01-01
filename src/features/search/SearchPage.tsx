import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { Icon } from '@/design-system/components/Icon';
import { plants } from '@/data/plants';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { SearchField } from '@/design-system/components/SearchField';
import { addRecentSearch, clearRecentSearches, getRecentSearches } from '@/lib/recentSearches';
import { PlantRows } from './PlantRows';
import { Trends } from './Trends';
import { searchPlants } from './searchPlants';
import styles from './Search.module.css';

/**
 * Search (`Search_input`, `Search_results`, `Search_error`): results appear
 * as you type. The text lives in the address (`/search?q=`), so Back from a
 * plant returns to the same results. Recent searches stay on this device.
 */
export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [recent, setRecent] = useState(getRecentSearches);
  const query = params.get('q') ?? '';
  const trimmed = query.trim();
  const results = searchPlants(query);

  const setQuery = (value: string) => setParams(value ? { q: value } : {}, { replace: true });
  const remember = () => setRecent(addRecentSearch(query));
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    remember();
  }

  return (
    <div className={styles.screen}>
      <ScreenHeader title="Search" onBack={goBack} />
      <form role="search" onSubmit={submit}>
        <SearchField
          label="Search plants"
          placeholder="Search plants by name"
          value={query}
          onValueChange={setQuery}
        />
      </form>

      <p className="visually-hidden" role="status">
        {trimmed && (results.length === 1 ? '1 plant found' : `${results.length} plants found`)}
      </p>

      {!trimmed && (
        <>
          <Trends />
          {recent.length > 0 && (
            <section className={styles.section} aria-labelledby="recent-title">
              <div className={styles.sectionHeader}>
                <h2 id="recent-title" className={styles.sectionTitle}>
                  Recent searches
                </h2>
                <Button
                  variant="text"
                  size="small"
                  onClick={() => {
                    clearRecentSearches();
                    setRecent([]);
                  }}
                >
                  Clear
                </Button>
              </div>
              <ul className={styles.recent}>
                {recent.map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      className={styles.recentItem}
                      onClick={() => setQuery(item)}
                    >
                      <Icon name="history" className={styles.recentIcon} />
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className={styles.lead}>
            Search by common or scientific name, or{' '}
            <Link to="/categories" className={styles.textLink}>
              browse plant categories
            </Link>
            .
          </p>
        </>
      )}

      {trimmed && results.length > 0 && (
        <PlantRows
          plants={results}
          label={`Results for ${trimmed}`}
          onOpen={remember}
          highlight={trimmed}
        />
      )}

      {trimmed && results.length === 0 && (
        <EmptyState title="Hmm… nothing came up!" largeTitle>
          <p>
            We couldn’t find any matches for “{trimmed}”. Double-check your spelling or try
            different keywords. The app knows {plants.length} plants so far; a photo may still find
            yours.
          </p>
          <ButtonLink to="/categories">Explore Categories</ButtonLink>
          <ButtonLink to="/scan" variant="text">
            Scan a plant
          </ButtonLink>
        </EmptyState>
      )}
    </div>
  );
}
