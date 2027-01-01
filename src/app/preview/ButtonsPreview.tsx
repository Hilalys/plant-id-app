import { useState } from 'react';
import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import { iconBodies } from '@/design-system/components/Icon/icons.generated';
import { IconButton } from '@/design-system/components/IconButton';
import styles from './Preview.module.css';

const iconNames = Object.keys(iconBodies) as IconName[];

/**
 * Buttons and icons on the /components gallery.
 */
export function ButtonsPreview() {
  const [flashOn, setFlashOn] = useState(false);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1500);
  }

  return (
    <>
      <section className={styles.section} aria-labelledby="buttons-heading">
        <h2 id="buttons-heading" className={styles.heading}>
          Buttons
        </h2>
        <div className={styles.stack}>
          <Button fullWidth loading={saving} onClick={save}>
            See Details
          </Button>
          <Button variant="secondary" fullWidth>
            Retake Photo
          </Button>
          <Button variant="quiet" icon="edit" fullWidth>
            Quiet
          </Button>
          <Button variant="secondary" icon="add" fullWidth>
            Add to Garden
          </Button>
          <Button fullWidth disabled>
            Save
          </Button>
          <div className={styles.row}>
            <Button size="small">Go to Search</Button>
            <Button variant="text" size="small">
              Not my plant
            </Button>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="icon-buttons-heading">
        <h2 id="icon-buttons-heading" className={styles.heading}>
          Icon buttons
        </h2>
        <div className={styles.row}>
          <IconButton icon="back" label="Back" />
          <IconButton icon="close" label="Close" variant="surface" />
          <IconButton
            icon={flashOn ? 'flash' : 'flash-off'}
            label="Flash"
            variant="surface"
            pressed={flashOn}
            onClick={() => setFlashOn((on) => !on)}
          />
          <IconButton icon="history" label="Scan history" variant="surface" />
          <IconButton icon="image" label="Choose a photo" disabled />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="icons-heading">
        <h2 id="icons-heading" className={styles.heading}>
          Icons
        </h2>
        <ul className={styles.icons}>
          {iconNames.map((name) => (
            <li key={name} className={styles.iconItem}>
              <Icon name={name} />
              <span className={styles.iconName}>{name}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
