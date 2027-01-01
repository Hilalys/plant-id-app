import { useState } from 'react';
import type { ReactNode } from 'react';
import { Avatar } from '@/design-system/components/Avatar';
import { Button } from '@/design-system/components/Button';
import { profilePhotoSrc } from '@/lib/account';
import type { Account } from '@/lib/account';
import { ProfilePhotoSheet } from './ProfilePhotoSheet';
import styles from './SettingsPage.module.css';

/** Who is signed in: picture, name and details, with the way to change the picture. */
export function ProfileCard({ account, children }: { account: Account; children: ReactNode }) {
  const [editing, setEditing] = useState(false);
  return (
    <section className={styles.profile} aria-label="Your demo profile">
      <Avatar name={account.name} photo={profilePhotoSrc(account)} size="lg" />
      <div className={styles.profileText}>
        <p className={styles.profileName}>{account.name}</p>
        {children}
        <Button
          variant="text"
          size="small"
          icon="edit"
          className={styles.profileEdit}
          onClick={() => setEditing(true)}
        >
          Edit picture
        </Button>
      </div>
      <ProfilePhotoSheet account={account} open={editing} onClose={() => setEditing(false)} />
    </section>
  );
}
