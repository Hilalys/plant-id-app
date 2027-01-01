import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { EmptyState, SearchStatus } from '@/design-system/components/EmptyState';
import { ListRow } from '@/design-system/components/ListRow';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { SearchField } from '@/design-system/components/SearchField';
import { DownloadToggle } from '@/features/library/DownloadToggle';
import { categoryEntries, entryCount, getCategory } from '@/data/categories';
import { EatWarning } from './EatWarning';
import styles from './Search.module.css';

const emptyPicture = { plants: 'plant', diseases: 'leaf', mushrooms: 'mushroom' } as const;

/**
 * Categories Details (`421:44267`): one category's plants, leaf problems or
 * mushrooms, A to Z, with "Search in <category>" as in the frame.
 * Food-sounding categories open with the eat warning. The search is kept in
 * the address (?q=), so Back from a plant returns to the same list.
 */
export function CategoryPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const category = getCategory(id);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const goBack = () => (location.key === 'default' ? navigate('/categories') : navigate(-1));

  if (!category) {
    return (
      <div className={styles.screen}>
        <ScreenHeader title="Category not found" onBack={goBack} />
        <EmptyState>
          <p>There’s no category at this address. The link may be mistyped.</p>
          <ButtonLink to="/categories">See all categories</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  const entries = categoryEntries(category);
  const shown = entries.filter((entry) => {
    const text = `${entry.title} ${entry.subtitle}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return (
    <div className={styles.screen}>
      <ScreenHeader title={category.name} onBack={goBack} />
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <SearchField
          label={`Search in ${category.name}`}
          placeholder={`Search in ${category.name}`}
          value={query}
          onValueChange={(value) => setParams(value ? { q: value } : {}, { replace: true })}
        />
      </form>
      {category.eatWarning && <EatWarning />}
      <p className={styles.lead}>
        {category.description} {entryCount(category, entries.length)}, A to Z.
      </p>
      {category.kind === 'diseases' && (
        <p className={styles.lead}>
          To check a leaf, use{' '}
          <Link to="/scan?mode=diagnose" className={styles.textLink}>
            Diagnose on the Scan screen
          </Link>
          .
        </p>
      )}
      {words.length > 0 && (
        <SearchStatus none={shown.length === 0} picture={emptyPicture[category.kind]}>
          {shown.length === 0
            ? `Nothing in ${category.name} matches “${query.trim()}”.`
            : `${shown.length} of ${entries.length} match “${query.trim()}”.`}
        </SearchStatus>
      )}
      <DownloadToggle photos={entries.flatMap((entry) => entry.imageSrc ?? [])} />
      <ul className={styles.rows} aria-label={category.name}>
        {shown.map((entry) => (
          <li key={entry.key}>
            <ListRow
              to={entry.to}
              title={entry.title}
              subtitle={entry.subtitle}
              imageSrc={entry.imageSrc}
              highlight={query}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
