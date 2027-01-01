import type { ComponentPropsWithRef } from 'react';
import { Icon } from '@/design-system/components/Icon';
import type { IconName, IconSize } from '@/design-system/components/Icon';
import styles from './IconButton.module.css';

export type IconButtonVariant = 'plain' | 'surface' | 'confirm' | 'reject';

export type IconButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'aria-label' | 'aria-pressed'
> & {
  icon: IconName;
  /** Required: an icon alone has no accessible name. Name the action ("Back", "Close"). */
  label: string;
  /**
   * plain: icon only (back chevron, header actions). surface: round light button
   * (camera controls). confirm / reject: filled green or red circle with a white
   * icon, for a yes / no answer ("Is it true?" on the result).
   */
  variant?: IconButtonVariant;
  /** Icon size: md (24 px) unless the frame shows another. */
  iconSize?: IconSize;
  /**
   * Makes it a toggle (flash on/off). Keep the label the same in both states;
   * screen readers announce "pressed" / "not pressed".
   */
  pressed?: boolean;
};

/**
 * Icon-only button in the 50×50 frame from the Figma rule. The whole frame is
 * the touch target, above the 44 px minimum.
 */
export function IconButton({
  icon,
  label,
  variant = 'plain',
  iconSize = 'md',
  pressed,
  type = 'button',
  className,
  ...rest
}: IconButtonProps) {
  const classes = [styles.iconButton, styles[variant], className].filter(Boolean).join(' ');
  return (
    <button {...rest} type={type} className={classes} aria-label={label} aria-pressed={pressed}>
      <Icon name={icon} size={iconSize} />
    </button>
  );
}
