import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { AddToGarden } from '@/features/plants/AddToGarden';
import styles from '@/features/plants/PlantPage.module.css';
import { usePhotoUrl } from '@/features/scan/result/usePhotoUrl';
import { useGarden } from './useGarden';

/**
 * A scanned plant in your Garden that we have no care notes on: your
 * photo, the model's name for it, and the same Garden card as a Plant Page.
 */
export function ScannedPlantPage() {
  const { name = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const garden = useGarden();
  const entry =
    garden.status === 'ready'
      ? garden.entries.find((item) => item.kind === 'scan' && item.plantId === name)
      : undefined;
  // Kept after Remove, so the page still shows the plant while Undo is offered.
  const [seen, setSeen] = useState(entry);
  if (entry && entry !== seen) setSeen(entry);
  const photoUrl = usePhotoUrl(seen?.photo);
  const goBack = () => (location.key === 'default' ? navigate('/garden') : navigate(-1));

  if (!seen) {
    return (
      <main className={styles.page}>
        <ScreenHeader
          title={garden.status === 'loading' ? 'Garden' : 'Plant not found'}
          onBack={goBack}
        />
        {garden.status !== 'loading' && (
          <EmptyState>
            <p>This plant isn’t in your Garden on this device.</p>
            <ButtonLink to="/garden">Go to Garden</ButtonLink>
          </EmptyState>
        )}
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <ScreenHeader title={name} onBack={goBack} />
      {photoUrl && <img className={styles.heroImage} src={photoUrl} alt="Your scan" />}
      <div className={styles.titles}>
        <h2 className={styles.name}>{name}</h2>
        <p className={styles.scientific}>From your scan</p>
      </div>
      <AddToGarden id={name} name={name} kind="scan" photo={seen.photo} />
      <p className={styles.summary}>
        We don’t have care notes for this plant yet. The name comes from the scan and can be wrong,
        so compare the leaves with photos before you trust it.
      </p>
    </main>
  );
}
