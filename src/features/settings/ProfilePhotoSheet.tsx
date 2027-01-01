import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Avatar } from '@/design-system/components/Avatar';
import { Button } from '@/design-system/components/Button';
import { Sheet } from '@/design-system/components/Sheet';
import { profilePhotoSrc, setProfilePhoto } from '@/lib/account';
import type { Account } from '@/lib/account';
import { shrinkPhoto } from '@/lib/hub';
import { figmaImage } from '@/lib/images';
import styles from './ProfilePhotoSheet.module.css';

/** Longest side of a picture kept with the account. */
const PROFILE_PHOTO_SIZE = 256;

const PICTURES = [
  { path: 'avatars/demo-user', label: 'Portrait' },
  { path: 'avatars/succulents', label: 'Succulent' },
  { path: 'categories/ferns', label: 'Ferns' },
  { path: 'categories/flowering-plants', label: 'Blue flowers' },
  { path: 'home/categories-card', label: 'Bird of paradise' },
] as const;

type ProfilePhotoSheetProps = { account: Account; open: boolean; onClose: () => void };

/**
 * Change the profile picture: a photo from this device, one of the
 * app's pictures, or none (initials). It shows at once and stays on this
 * device.
 */
export function ProfilePhotoSheet({ account, open, onClose }: ProfilePhotoSheetProps) {
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  function choose(photo: string | undefined, said: string) {
    setProfilePhoto(photo);
    setMessage(said);
  }

  async function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = '';
    if (!picked) return;
    const photo = await shrinkPhoto(picked, PROFILE_PHOTO_SIZE);
    if (photo) choose(photo, 'Your photo is now your profile picture.');
    else setMessage('That photo couldn’t be opened. Try another one.');
  }

  function close() {
    setMessage('');
    onClose();
  }

  return (
    <Sheet open={open} onClose={close} title="Profile picture">
      <div className={styles.sheet}>
        <Avatar name={account.name} photo={profilePhotoSrc(account)} size="xl" />
        <Button variant="secondary" fullWidth icon="image" onClick={() => file.current?.click()}>
          Choose a photo
        </Button>
        <input
          ref={file}
          type="file"
          accept="image/*"
          className="visually-hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => void pickPhoto(event)}
        />
        <ul className={styles.pictures} aria-label="Or pick a picture">
          {PICTURES.map(({ path, label }) => (
            <li key={path}>
              <button
                type="button"
                className={styles.picture}
                aria-label={label}
                aria-pressed={account.photo === path}
                onClick={() => choose(path, `${label} is now your profile picture.`)}
              >
                <img src={figmaImage(path)} alt="" />
              </button>
            </li>
          ))}
        </ul>
        {account.photo && (
          <Button
            variant="text"
            icon="delete"
            onClick={() => choose(undefined, 'Picture removed. Your initials show instead.')}
          >
            Remove picture
          </Button>
        )}
        <p role="status" className={styles.status}>
          {message}
        </p>
        <p className={styles.note}>Kept on this device only.</p>
        <Button fullWidth onClick={close}>
          Done
        </Button>
      </div>
    </Sheet>
  );
}
