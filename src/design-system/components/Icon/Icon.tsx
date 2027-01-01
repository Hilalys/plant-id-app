import { iconBodies, iconViewBox } from './icons.generated';
import styles from './Icon.module.css';

export type IconName = keyof typeof iconBodies;
export type IconSize = 'sm' | 'row' | 'field' | 'md' | 'lg' | 'tool' | 'feature' | 'xl';

export type IconProps = {
  name: IconName;
  /**
   * As in the frames: sm 16 px, row 20 px (rows, chevrons, buttons), field 22 px
   * (search), md 24 px (default), lg 32 px (tab bar), tool 36 px (Care tools),
   * feature 56 px, xl 96 px (illustrations). Every icon fills its box, so the
   * same size looks the same.
   */
  size?: IconSize;
  /**
   * What the icon means, for screen readers. Leave it out when the icon sits
   * next to text that already says it (the icon is then hidden from assistive tech).
   */
  label?: string | undefined;
  className?: string | undefined;
};

/**
 * Streamline Core line icon, drawn inline so it ships with the app and
 * takes the text color (`currentColor`).
 */
export function Icon({ name, size = 'md', label, className }: IconProps) {
  const classes = [styles.icon, styles[size], className].filter(Boolean).join(' ');
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <svg
      className={classes}
      viewBox={iconViewBox}
      focusable="false"
      {...a11y}
      // Static markup from icons.generated.ts (Streamline package), never user input.
      dangerouslySetInnerHTML={{ __html: iconBodies[name] }}
    />
  );
}
