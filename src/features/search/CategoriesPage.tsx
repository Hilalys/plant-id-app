import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { DownloadToggle } from '@/features/library/DownloadToggle';
import { categoryCover, categoryEntries, entryCount, orderedCategories } from '@/data/categories';
import styles from './Search.module.css';

const allPhotos = orderedCategories.flatMap((category) =>
  categoryEntries(category).flatMap((entry) => entry.imageSrc ?? []),
);

/**
 * Categories (`Search (Categories)`, `421:44196`): the search entry, then
 * Figma's eleven categories with Hilal's covers, in the frame's order.
 */
export function CategoriesPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));

  return (
    <div className={styles.screen}>
      <ScreenHeader title="Categories" onBack={goBack} />
      <Link to="/search" className={styles.searchLink}>
        <Icon name="search" size="field" className={styles.searchIcon} />
        <span>Search for plants and more</span>
      </Link>
      <DownloadToggle photos={allPhotos} />
      <ul className={styles.grid} aria-label="Categories">
        {orderedCategories.map((category) => (
          <li key={category.id}>
            <Link to={`/categories/${category.id}`} className={styles.tile}>
              {/* Decorative: the name under it says what the category is. */}
              <img
                src={categoryCover(category)}
                alt=""
                className={styles.tileImage}
                loading="lazy"
                decoding="async"
              />
              <span className={styles.tileText}>
                <span className={styles.tileName}>{category.name}</span>
                <span className={styles.tileCount}>
                  {entryCount(category, categoryEntries(category).length)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
