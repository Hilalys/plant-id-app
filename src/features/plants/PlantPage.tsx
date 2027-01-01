import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { Tabs } from '@/design-system/components/Tabs';
import { getPlant, plantPhoto } from '@/data/plants';
import { AddToGarden } from './AddToGarden';
import { PlantCare } from './PlantCare';
import { PlantChips } from './PlantChips';
import { PlantDetails } from './PlantDetails';
import { PlantOverview } from './PlantOverview';
import styles from './PlantPage.module.css';

/**
 * Plant Page (`421:44520`): photo, name, four chips, then Overview / Care /
 * Details. Safety sits on Overview, the tab that opens first. "Add to Garden"
 * sits under the chips, where it's seen without scrolling.
 */
export function PlantPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const plant = getPlant(id);

  // Opened directly (no history in the app): Back goes Home instead of leaving.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));

  if (!plant) {
    return (
      <main className={styles.page}>
        <ScreenHeader title="Plant not found" onBack={goBack} />
        <EmptyState>
          <p>
            We don’t have a page for this plant. The link may be mistyped, or the plant may not be
            in the app yet.
          </p>
          <ButtonLink to="/">Go to Home</ButtonLink>
        </EmptyState>
      </main>
    );
  }

  const photo = plantPhoto(plant);

  return (
    <main className={styles.page}>
      <ScreenHeader title={plant.commonName} onBack={goBack} />
      {photo && (
        <figure className={styles.hero}>
          <img
            className={styles.heroImage}
            src={photo.src}
            alt={`Photo: ${plant.commonName}`}
            decoding="async"
          />
          <figcaption>
            <a href={photo.sourceUrl} className={styles.credit} target="_blank" rel="noreferrer">
              {photo.credit}
              <span className="visually-hidden"> (opens iNaturalist in a new tab)</span>
            </a>
          </figcaption>
        </figure>
      )}
      <div className={styles.titles}>
        <h2 className={styles.name}>{plant.commonName}</h2>
        <p className={styles.scientific}>{plant.scientificName}</p>
      </div>
      <PlantChips plant={plant} />
      <AddToGarden id={plant.id} name={plant.commonName} />
      <Tabs
        label="Plant information"
        selectedId={tab}
        onSelectedChange={setTab}
        items={[
          { id: 'overview', label: 'Overview', content: <PlantOverview plant={plant} /> },
          { id: 'care', label: 'Care', content: <PlantCare plant={plant} /> },
          { id: 'details', label: 'Details', content: <PlantDetails plant={plant} /> },
        ]}
      />
    </main>
  );
}
