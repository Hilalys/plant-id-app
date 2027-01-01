import { Link } from 'react-router-dom';
import type { Ref } from 'react';
import type { To } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './Button.module.css';
import type { ButtonSize, ButtonVariant } from './Button';

export type ButtonLinkProps = {
  to: To;
  /** History state for the destination (e.g. where to return after signing in). */
  state?: unknown;
  children: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Icon before the label. Decorative: the label already names the destination. */
  icon?: IconName;
  className?: string | undefined;
  ref?: Ref<HTMLAnchorElement>;
};

/**
 * A link that looks like a Button, for actions that go to another screen
 * ("See Details"). It stays a link, so screen readers announce where it goes
 * and it opens in a new tab like any link.
 */
export function ButtonLink({
  to,
  state,
  children,
  variant = 'primary',
  size = 'large',
  fullWidth = false,
  icon,
  className,
  ref,
}: ButtonLinkProps) {
  const classes = [
    styles.button,
    styles.link,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Link ref={ref} to={to} state={state} className={classes}>
      {icon && <Icon name={icon} size={size === 'large' ? 'row' : 'sm'} />}
      {children}
    </Link>
  );
}
