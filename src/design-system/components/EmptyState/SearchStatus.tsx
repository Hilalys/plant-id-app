import type { ReactNode } from 'react';
import { EmptyPicture } from './EmptyPicture';
import type { EmptyPictureName } from './EmptyPicture';
import styles from './EmptyState.module.css';

export type SearchStatusProps = {
  /** Nothing matches: the picture shows above the words. */
  none: boolean;
  picture?: EmptyPictureName;
  children: ReactNode;
};

/** How many items match a search in a list, announced politely; with a picture when none do. */
export function SearchStatus({ none, picture, children }: SearchStatusProps) {
  return (
    <div className={none ? styles.noMatches : undefined}>
      {none && <EmptyPicture {...(picture && { name: picture })} />}
      <p role="status" className={styles.text}>
        {children}
      </p>
    </div>
  );
}
