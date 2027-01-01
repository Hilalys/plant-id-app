import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { Tabs } from '@/design-system/components/Tabs';
import { getMushroom, lookAlikesOf, mushroomPhoto } from '@/data/mushrooms';
import { AddToGarden } from '@/features/plants/AddToGarden';
import { BadgedPhoto } from './BadgedPhoto';
import { LookAlikes } from './LookAlikes';
import { MushroomChips } from './MushroomChips';
import { MushroomToxicity } from './MushroomToxicity';
import { MushroomWarning } from './MushroomWarning';
import styles from './Mushroom.module.css';

/**
 * Mushroom Page (`421:38589`), as in Hilal's frame: the warning, the photo
 * with its danger badge, name, chips, Add to Garden, then Overview /
 * Identification / Toxicity. No edibility, ever.
 */
export function MushroomPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const mushroom = getMushroom(id);

  // Opened directly (no history in the app): Back goes Home instead of leaving.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));

  if (!mushroom) {
    return (
      <main className={styles.page}>
        <ScreenHeader title="Mushroom not found" onBack={goBack} />
        <EmptyState picture="mushroom">
          <p>We don’t have a page for this mushroom. The link may be mistyped.</p>
          <ButtonLink to="/categories/mushrooms">See all mushrooms</ButtonLink>
        </EmptyState>
      </main>
    );
  }

  const photo = mushroomPhoto(mushroom);
  const dangerous = mushroom.danger !== 'not-listed';

  return (
    <main className={styles.page}>
      <ScreenHeader title={mushroom.commonName} onBack={goBack} />
      <MushroomWarning />
      {photo && (
        <figure className={styles.hero}>
          <BadgedPhoto danger={mushroom.danger}>
            <img
              className={styles.heroImage}
              src={photo.src}
              alt={`Photo: ${mushroom.commonName}`}
              decoding="async"
            />
          </BadgedPhoto>
          <figcaption>
            <a href={photo.sourceUrl} className={styles.credit} target="_blank" rel="noreferrer">
              {photo.credit}
              <span className="visually-hidden"> (opens iNaturalist in a new tab)</span>
            </a>
          </figcaption>
        </figure>
      )}
      <div className={styles.titles}>
        <h2 className={styles.name}>{mushroom.commonName}</h2>
        <p className={styles.scientific}>{mushroom.scientificName}</p>
      </div>
      <MushroomChips mushroom={mushroom} />
      <AddToGarden id={mushroom.id} name={mushroom.commonName} kind="mushroom" />
      <Tabs
        label="Mushroom information"
        selectedId={tab}
        onSelectedChange={setTab}
        className={styles.tabs}
        items={[
          {
            id: 'overview',
            label: 'Overview',
            content: (
              <div className={styles.panel}>
                <p className={styles.body}>{mushroom.summary}</p>
                <p className={styles.body}>
                  <strong>Where it grows:</strong> {mushroom.habitat}
                </p>
              </div>
            ),
          },
          {
            id: 'identification',
            label: 'Identification',
            content: (
              <div className={styles.panel}>
                <p className={styles.body}>
                  Telling mushrooms apart takes an expert with the mushroom in hand: details like
                  spore color and the base of the stem matter, and a photo can&apos;t show them.
                </p>
                <LookAlikes
                  title={dangerous ? 'Often mixed up with' : 'Dangerous look-alikes'}
                  mushrooms={lookAlikesOf(mushroom)}
                  level={3}
                />
              </div>
            ),
          },
          { id: 'toxicity', label: 'Toxicity', content: <MushroomToxicity mushroom={mushroom} /> },
        ]}
      />
    </main>
  );
}
