import type { ReactNode } from 'react';
import { EmptyPicture } from './EmptyPicture';
import type { EmptyPictureName } from './EmptyPicture';
import styles from './EmptyState.module.css';

export type EmptyStateProps = {
  /** The potted plant, unless the screen is about sick leaves or mushrooms. */
  picture?: EmptyPictureName;
  title?: string;
  /** 24 px instead of 18: the answer to a search or a scan, as in the frames. */
  largeTitle?: boolean;
  /** One or two sentences of help, then at most one solid button. */
  children?: ReactNode;
};

/** Nothing to show yet, or nothing found: a picture, what's going on and what to do. */
export function EmptyState({ picture, title, largeTitle = false, children }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <EmptyPicture {...(picture && { name: picture })} />
      {title && <h2 className={largeTitle ? styles.largeTitle : styles.title}>{title}</h2>}
      {children}
    </div>
  );
}
