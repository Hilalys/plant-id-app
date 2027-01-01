import { Link } from 'react-router-dom';
import type { To } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './ListRow.module.css';

export type ListRowProps = {
  /** Where the row goes. Without it the row is plain text (nothing to open). */
  to?: To | undefined;
  /** History state for the destination (e.g. the scan a result belongs to). */
  state?: unknown;
  title: string;
  /** Second line, e.g. the scientific name. */
  subtitle?: string | undefined;
  /** Photo URL. Decorative: the title already names the plant. */
  imageSrc?: string | undefined;
  /** Text to mark in green inside the title (the search, as in `Search_results`). */
  highlight?: string | undefined;
  /** Shown instead of a photo when there is none. */
  fallbackIcon?: IconName;
  /** large: the categories card on Home, taller and with a bigger title. */
  size?: 'default' | 'large';
  className?: string | undefined;
};

/**
 * Garden and search result row from Figma (`search_result_plant`): photo,
 * name, scientific name and a chevron. The whole row is one link, so it is
 * one Tab stop and one big tap target (a row with nothing to open is plain text). Put rows in a <ul> so the count is announced.
 */
export function ListRow({
  to,
  state,
  title,
  subtitle,
  imageSrc,
  highlight,
  fallbackIcon = 'leaf',
  size = 'default',
  className,
}: ListRowProps) {
  const classes = [styles.row, size === 'large' && styles.large, className]
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      <span className={styles.media}>
        {imageSrc ? (
          <img src={imageSrc} alt="" className={styles.image} loading="lazy" decoding="async" />
        ) : (
          <Icon name={fallbackIcon} size="lg" />
        )}
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{marked(title, highlight)}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
    </>
  );
  if (to === undefined) return <div className={classes}>{content}</div>;
  return (
    <Link to={to} state={state} className={classes}>
      {content}
      <Icon name="chevron-right" size="row" className={styles.chevron} />
    </Link>
  );
}

/** The title with the first case-insensitive match of `part` in a <mark>. */
function marked(title: string, part: string | undefined) {
  const needle = part?.trim().toLowerCase();
  const start = needle ? title.toLowerCase().indexOf(needle) : -1;
  if (!needle || start < 0) return title;
  const end = start + needle.length;
  return (
    <>
      {title.slice(0, start)}
      <mark className={styles.mark}>{title.slice(start, end)}</mark>
      {title.slice(end)}
    </>
  );
}
