import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, ButtonLink } from '@/design-system/components/Button';
import type { ButtonProps } from '@/design-system/components/Button';
import { Toast } from '@/design-system/components/Toast';
import { cameFromGarden } from '@/features/garden/gardenItem';
import { EditSheet } from '@/features/garden/EditSheet';
import { useGarden } from '@/features/garden/useGarden';
import { useGardenActions } from '@/features/garden/useGardenActions';
import type { GardenNotice } from '@/features/garden/useGardenActions';
import { makeThumbnail } from '@/lib/camera';
import { addToGarden } from '@/lib/storage';
import type { GardenKind } from '@/lib/storage';
import { GardenActions } from './GardenActions';
import styles from './PlantPage.module.css';

/** Longest side of the photo kept with a scanned plant. */
const GARDEN_PHOTO_SIZE = 720;

export type AddToGardenProps = {
  /** The plant's or mushroom's data id; for a scanned plant, the model's name for it. */
  id: string;
  /** Its common name, for the announcement. */
  name: string;
  kind?: GardenKind;
  /** The scan's photo, kept with a scanned plant we have no notes on. */
  photo?: Blob | undefined;
  variant?: ButtonProps['variant'];
};

/**
 * "Add to Garden", on the Plant Page, the Mushroom Page and scan results.
 * Once the plant is in the Garden, the same button becomes
 * "Go to Garden". Opened from the Garden, the page shows Edit (its name, or
 * remove it, with Undo) and Reminders there instead.
 */
export function AddToGarden({ id, name, kind = 'plant', photo, variant }: AddToGardenProps) {
  const garden = useGarden();
  const location = useLocation();
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState<GardenNotice | null>(null);
  const [editing, setEditing] = useState(false);
  const actions = useGardenActions(name);
  /** The button used is about to be replaced: focus the first action when it appears. */
  const focusActions = useRef(false);
  const actionList = useRef<HTMLUListElement>(null);
  const gardenLink = useRef<HTMLAnchorElement>(null);
  const openedFromGarden = cameFromGarden(location.state);

  const entry =
    garden.status === 'ready'
      ? garden.entries.find((item) => item.plantId === id && (item.kind ?? 'plant') === kind)
      : undefined;
  const notice = actions.notice ?? added;
  const inGarden = entry !== undefined;

  // The button that was pressed is replaced: keep keyboard focus nearby.
  useEffect(() => {
    if (inGarden && focusActions.current) {
      focusActions.current = false;
      const next = gardenLink.current ?? actionList.current?.querySelector<HTMLElement>('button');
      next?.focus();
    }
  }, [inGarden]);

  async function add() {
    setSaving(true);
    actions.dismiss();
    try {
      const kept = photo && (await makeThumbnail(photo, GARDEN_PHOTO_SIZE));
      focusActions.current = true;
      await addToGarden(id, Date.now(), kind, kept);
      setAdded({ message: `${name} added to your Garden.` });
    } catch {
      focusActions.current = false;
      setAdded({
        message: "This browser isn't letting the app save on this device, so it can't be added.",
        problem: true,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.garden}>
      {entry ? (
        <>
          {entry.nickname && (
            <p className={styles.gardenNote}>In your Garden as “{entry.nickname}”</p>
          )}
          {openedFromGarden ? (
            <GardenActions
              listRef={actionList}
              remindersTo={remindersPath(id, kind)}
              onEdit={() => setEditing(true)}
            />
          ) : (
            <ButtonLink ref={gardenLink} to="/garden" variant="secondary" icon="garden" fullWidth>
              Go to Garden
            </ButtonLink>
          )}
          <EditSheet
            open={editing}
            name={entry.nickname ?? name}
            nickname={entry.nickname ?? ''}
            commonName={name}
            onClose={() => setEditing(false)}
            onRename={(nickname) => {
              setEditing(false);
              setAdded(null);
              void actions.rename(entry, nickname);
            }}
            onRemove={() => {
              setEditing(false);
              setAdded(null);
              void actions.remove(entry);
            }}
          />
        </>
      ) : (
        <Button
          icon="add"
          fullWidth
          {...(variant && { variant })}
          loading={saving}
          loadingLabel="adding"
          disabled={garden.status !== 'ready'}
          onClick={() => void add()}
        >
          Add to Garden
        </Button>
      )}
      <Toast
        message={notice?.message ?? ''}
        problem={notice?.problem ?? false}
        {...(notice?.removed && {
          actionLabel: 'Undo',
          onAction: () => {
            focusActions.current = true;
            void actions.undo();
          },
        })}
        onDismiss={() => {
          setAdded(null);
          actions.dismiss();
        }}
        focusAction
      />
      {garden.status === 'unavailable' && (
        <p className={styles.gardenNote}>
          This browser isn&apos;t letting the app save on this device, so the Garden is off. Private
          browsing often blocks it.
        </p>
      )}
    </div>
  );
}

/** Reminders are for plants; a scanned one brings its name along, since we have no notes on it. */
function remindersPath(id: string, kind: GardenKind): string | undefined {
  if (kind === 'mushroom') return undefined;
  const params = new URLSearchParams(kind === 'scan' ? { plant: id, name: id } : { plant: id });
  return `/reminders/new?${params.toString()}`;
}
