import type { Ref } from 'react';
import { Button, ButtonLink } from '@/design-system/components/Button';
import styles from './GardenActions.module.css';

export type GardenActionsProps = {
  /** Where Reminders goes; without it (mushrooms) Edit has the full width. */
  remindersTo: string | undefined;
  onEdit: () => void;
  listRef?: Ref<HTMLUListElement>;
};

/**
 * What you can do with a plant opened from your Garden: Edit and Reminders
 * share the width that Add to Garden and Go to Garden have elsewhere,
 * in gray and black, so the plant stays the main thing.
 * Removing it is inside Edit.
 */
export function GardenActions({ remindersTo, onEdit, listRef }: GardenActionsProps) {
  return (
    <ul ref={listRef} className={styles.actions} aria-label="In your Garden">
      <li>
        <Button variant="quiet" icon="edit" fullWidth className={styles.action} onClick={onEdit}>
          Edit
        </Button>
      </li>
      {remindersTo && (
        <li>
          <ButtonLink
            to={remindersTo}
            variant="quiet"
            icon="reminder"
            fullWidth
            className={styles.action}
          >
            Reminders
          </ButtonLink>
        </li>
      )}
    </ul>
  );
}
