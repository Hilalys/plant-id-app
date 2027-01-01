import type { ReactNode } from 'react';
import { IconButton } from '@/design-system/components/IconButton';
import styles from './ScreenHeader.module.css';

export type ScreenHeaderProps = {
  /** The screen's name. Rendered as the page's h1, so it can take focus after navigation. */
  title: string;
  /** Shows the back chevron when given. */
  onBack?: (() => void) | undefined;
  backLabel?: string;
  /** Optional control on the right (an IconButton). */
  action?: ReactNode;
  /** id for the heading, for focus management and aria-labelledby. */
  headingId?: string | undefined;
  className?: string | undefined;
};

/**
 * "Top arrow" from Figma: back chevron on the left, the screen title centered.
 * The title stays centered whether or not there is a back button or an action.
 */
export function ScreenHeader({
  title,
  onBack,
  backLabel = 'Back',
  action,
  headingId,
  className,
}: ScreenHeaderProps) {
  return (
    <header className={[styles.header, className].filter(Boolean).join(' ')}>
      <div className={styles.side}>
        {onBack && <IconButton icon="back" iconSize="row" label={backLabel} onClick={onBack} />}
      </div>
      <h1 id={headingId} className={styles.title} tabIndex={-1}>
        {title}
      </h1>
      <div className={`${styles.side} ${styles.end}`}>{action}</div>
    </header>
  );
}
