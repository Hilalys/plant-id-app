import { plantPhoto } from '@/data/plants';
import type { Plant } from '@/data/plants';
import styles from './ResultPage.module.css';

export type ReferencePhotoProps = {
  plant: Plant;
};

/**
 * A known photo of the plant next to the scan, so people can compare leaves
 * before trusting the answer. Credited, as CC BY requires.
 */
export function ReferencePhoto({ plant }: ReferencePhotoProps) {
  const photo = plantPhoto(plant);
  if (!photo) return null;

  return (
    <figure className={styles.reference}>
      <img
        className={styles.referenceImage}
        src={photo.src}
        alt={`Reference photo: ${plant.commonName}`}
        loading="lazy"
        decoding="async"
      />
      <figcaption className={styles.referenceText}>
        <span>Compare your plant with this photo.</span>
        <a href={photo.sourceUrl} className={styles.credit} target="_blank" rel="noreferrer">
          {photo.credit}
          <span className="visually-hidden"> (opens iNaturalist in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
