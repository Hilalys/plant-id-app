import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'text' | 'danger';
export type ButtonSize = 'large' | 'small';

export type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children'> & {
  children: string;
  /** primary: filled green. secondary: light with a green border. quiet: gray border and dark text, for things you rarely need. text: no frame. danger: red text, for taking something away. */
  variant?: ButtonVariant;
  /** large: 44 px, 16 px label (result and form actions). small: pill, 14 px label. */
  size?: ButtonSize;
  /** Stretch to the width of the container (the Figma result-screen actions). */
  fullWidth?: boolean;
  /** Icon before the label. Decorative: the label already names the action. */
  icon?: IconName;
  /** Shows a spinner, keeps focus, and ignores clicks until the work is done. */
  loading?: boolean;
  /** Added to the accessible name while loading. */
  loadingLabel?: string;
};

export function Button({
  children,
  variant = 'primary',
  size = 'large',
  fullWidth = false,
  icon,
  loading = false,
  loadingLabel = 'loading',
  type = 'button',
  className,
  onClick,
  ...rest
}: ButtonProps) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // While loading the button stays focusable (aria-disabled, not disabled),
  // so keyboard focus isn't lost in the middle of an action.
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  const iconSize = size === 'large' ? 'row' : 'sm';

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      aria-disabled={loading || undefined}
      onClick={handleClick}
    >
      {loading ? (
        <Icon name="loading" size={iconSize} className={styles.spinner} />
      ) : (
        icon && <Icon name={icon} size={iconSize} />
      )}
      <span>
        {children}
        {loading && <span className="visually-hidden">, {loadingLabel}</span>}
      </span>
    </button>
  );
}
