import type { ReactNode } from 'react';
import { lightStatusBar } from '@/app/stage/phoneFrame';
import { IconButton } from '@/design-system/components/IconButton';
import { figmaImage } from '@/lib/images';
import styles from './AccountScreen.module.css';

export type AccountScreenProps = {
  title: string;
  /** Hilal's plant photo on top, as on Sign up, Forgot password and Reset password. */
  photo?: boolean;
  onBack?: (() => void) | undefined;
  children: ReactNode;
};

/**
 * The frame shared by the account screens (`Sign up` … `Password changed`):
 * Hilal's photo with the page sliding over it, or a plain page with the title
 * centered. A Back button sits top left, since the app may run without browser
 * controls.
 */
export function AccountScreen({ title, photo = false, onBack, children }: AccountScreenProps) {
  return (
    <div className={[styles.page, photo && styles.withPhoto].filter(Boolean).join(' ')}>
      {photo && (
        <div className={styles.hero} {...lightStatusBar}>
          {/* Hilal's photo; decorative, the title says what the screen is. */}
          <img
            src={figmaImage('account/sign-up')}
            alt=""
            className={styles.photo}
            decoding="async"
          />
        </div>
      )}
      {onBack && (
        <div className={styles.top}>
          <IconButton
            icon="back"
            label="Back"
            variant={photo ? 'surface' : 'plain'}
            onClick={onBack}
          />
        </div>
      )}
      <main className={styles.sheet}>
        <h1 className={styles.title} tabIndex={-1}>
          {title}
        </h1>
        {children}
      </main>
    </div>
  );
}
