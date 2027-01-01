import { initialsOf } from './initials';
import styles from './Avatar.module.css';

export type AvatarProps = {
  /** The person's name; without a photo the avatar shows its initials. */
  name: string;
  /** Address of the profile picture. */
  photo?: string | undefined;
  /** sm 32 px (Hub posts), md 40 px (Share), home 50 px, lg 56 px (profile), xl 96 px (changing it). */
  size?: 'sm' | 'md' | 'home' | 'lg' | 'xl';
  className?: string | undefined;
};

/**
 * Round profile picture from the Hub and Home frames. A photo, or
 * the initials when there is none. Decorative: the name is always written
 * next to it.
 */
export function Avatar({ name, photo, size = 'sm', className }: AvatarProps) {
  return (
    <span
      className={[styles.avatar, styles[size], className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      {photo ? <img src={photo} alt="" className={styles.photo} /> : initialsOf(name)}
    </span>
  );
}
