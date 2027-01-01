import { Link } from 'react-router-dom';
import { getPlant, plantPhoto } from '@/data/plants';
import type { Plant } from '@/data/plants';
import styles from './Search.module.css';

/** Picked for the `Search_input` frame's Trends row; the app has no usage data. */
const TREND_IDS = [
  'monstera-deliciosa',
  'strelitzia-reginae',
  'spathiphyllum-wallisii',
  'epipremnum-aureum',
] as const;

const trends = TREND_IDS.map((id) => getPlant(id)).filter(
  (plant): plant is Plant => plant !== undefined,
);

/** "Trends" on Search: round photos with names, each opening its Plant Page. */
export function Trends() {
  return (
    <section className={styles.section} aria-labelledby="trends-title">
      <h2 id="trends-title" className={styles.sectionTitle}>
        Trends
      </h2>
      <ul className={styles.trends}>
        {trends.map((plant) => (
          <li key={plant.id}>
            <Link to={`/plants/${plant.id}`} className={styles.trend}>
              <img
                src={plantPhoto(plant)?.src}
                alt=""
                className={styles.trendPhoto}
                loading="lazy"
                decoding="async"
              />
              <span>{plant.commonName}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
