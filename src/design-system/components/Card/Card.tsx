import type { HTMLAttributes } from 'react';
import styles from './Card.module.css';

export type CardProps = HTMLAttributes<HTMLElement> & {
  /** The element to render: section or article when the card has its own heading. */
  as?: 'div' | 'section' | 'article' | 'li';
  /** Inner spacing; `none` for cards whose content reaches the edges (photos). */
  padding?: 'none' | 'default';
};

/** Light surface with a hairline border and rounded corners, as on Figma result and list cards. */
export function Card({ as: Element = 'div', padding = 'default', className, ...rest }: CardProps) {
  return (
    <Element
      {...rest}
      className={[styles.card, padding === 'default' && styles.padded, className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
