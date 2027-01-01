import { Chip } from '@/design-system/components/Chip';
import type { IconName } from '@/design-system/components/Icon';
import { onsetLabel } from '@/data/mushrooms';
import type { Mushroom } from '@/data/mushrooms';
import { DangerChip } from './DangerChip';
import styles from './Mushroom.module.css';

export type MushroomChipsProps = {
  mushroom: Mushroom;
  /** Chips that go first, e.g. "Possible match" on a result. */
  lead?: string;
};

/**
 * The chips under the name, in the Figma order: danger, season, toxin,
 * where it grows, how fast symptoms start. Icons from the app's set stand in
 * for Figma's emoji.
 */
export function MushroomChips({ mushroom, lead }: MushroomChipsProps) {
  const chips: [string, IconName][] = [
    [mushroom.season, 'calendar'],
    ...(mushroom.toxin ? [[mushroom.toxin, 'info'] as [string, IconName]] : []),
    [mushroom.place, 'leaf'],
    ...(mushroom.onset ? [[onsetLabel[mushroom.onset], 'reminder'] as [string, IconName]] : []),
  ];
  return (
    <ul className={styles.chips} aria-label="At a glance">
      {lead && (
        <li>
          <Chip>{lead}</Chip>
        </li>
      )}
      {mushroom.danger !== 'not-listed' && (
        <li>
          <DangerChip danger={mushroom.danger} />
        </li>
      )}
      {chips.map(([text, icon]) => (
        <li key={text}>
          <Chip icon={icon}>{text}</Chip>
        </li>
      ))}
    </ul>
  );
}
