import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './Chip.module.css';

export type ChipTone = 'neutral' | 'warning';

export type ChipProps = {
  children: string;
  /** Decorative icon before the text (the text carries the meaning). */
  icon?: IconName;
  /** warning: red text, border and a warning icon, for toxicity ("Toxic to pets"). */
  tone?: ChipTone;
  className?: string | undefined;
};

/**
 * Info chip from the Plant Page and results ("Easy to care", "Low water").
 * Not interactive. Group chips in a list so screen readers announce the count.
 */
export function Chip({ children, icon, tone = 'neutral', className }: ChipProps) {
  const iconName = icon ?? (tone === 'warning' ? 'warning' : undefined);
  return (
    <span className={[styles.chip, styles[tone], className].filter(Boolean).join(' ')}>
      {iconName && <Icon name={iconName} size="sm" />}
      {children}
    </span>
  );
}
