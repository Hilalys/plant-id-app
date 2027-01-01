import { Chip } from '@/design-system/components/Chip';
import { dangerLabel } from '@/data/mushrooms';
import type { MushroomDanger } from '@/data/mushrooms';

export type DangerChipProps = {
  danger: MushroomDanger;
  className?: string | undefined;
};

/** "Deadly poisonous" or "Poisonous" with a warning icon; nothing for the rest, never "safe". */
export function DangerChip({ danger, className }: DangerChipProps) {
  const label = dangerLabel[danger];
  return label ? (
    <Chip tone="warning" className={className}>
      {label}
    </Chip>
  ) : null;
}
