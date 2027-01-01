import type { ComponentPropsWithRef } from 'react';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './FilterChip.module.css';

export type FilterChipProps = Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'aria-pressed' | 'onClick'
> & {
  children: string;
  /** Icon while it's off ("add" on Share). The check replaces it when on. */
  icon?: IconName;
  selected: boolean;
  onSelectedChange: (selected: boolean) => void;
};

/**
 * Chip that turns a filter on or off (search results, categories). A toggle
 * button: screen readers hear "pressed". Selected chips fill green and show a
 * check, so the state isn't shown by color alone.
 */
export function FilterChip({
  children,
  icon,
  selected,
  onSelectedChange,
  className,
  type = 'button',
  ...rest
}: FilterChipProps) {
  return (
    <button
      {...rest}
      type={type}
      className={[styles.filterChip, className].filter(Boolean).join(' ')}
      aria-pressed={selected}
      onClick={() => onSelectedChange(!selected)}
    >
      {selected ? <Icon name="check" size="sm" /> : icon && <Icon name={icon} size="sm" />}
      {children}
    </button>
  );
}
