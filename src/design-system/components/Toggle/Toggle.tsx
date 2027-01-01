import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './Toggle.module.css';

export type ToggleProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'checked' | 'defaultChecked' | 'onChange' | 'children'
> & {
  /** Visible text that names the switch ("Download all to library"). */
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** `row`: a Settings row (icon, body-size text); `end`: text beside the switch, on the right (Water calculator); `hint` (default): small gray text, as on Garden. */
  variant?: 'hint' | 'row' | 'end';
  /** Icon before the text, for `row`. Decorative. */
  icon?: IconName | undefined;
};

/**
 * On/off switch from the Garden screen. A native checkbox with the switch
 * role: Space toggles it, screen readers say "on" / "off", and the whole row
 * (text included) is the tap target.
 */
export function Toggle({
  label,
  checked,
  onCheckedChange,
  variant = 'hint',
  icon,
  className,
  id,
  ...rest
}: ToggleProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <label
      htmlFor={inputId}
      className={[styles.toggle, variant === 'end' && styles.end, className]
        .filter(Boolean)
        .join(' ')}
    >
      {icon && <Icon name={icon} size="row" className={styles.icon} />}
      <span className={variant === 'hint' ? styles.label : styles.rowLabel}>{label}</span>
      <input
        {...rest}
        id={inputId}
        type="checkbox"
        role="switch"
        className={styles.switch}
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
      />
    </label>
  );
}
