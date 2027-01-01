import { useId, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Avatar } from '@/design-system/components/Avatar';
import { Button } from '@/design-system/components/Button';
import { FilterChip } from '@/design-system/components/FilterChip';
import { Icon } from '@/design-system/components/Icon';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { profilePhotoSrc, useAccount } from '@/lib/account';
import { addPost, HUB_LABELS, HubStorageFullError, POST_MAX_LENGTH, shrinkPhoto } from '@/lib/hub';
import type { HubLabel } from '@/lib/hub';
import { labelText } from './hubPosts';
import styles from './Hub.module.css';

/**
 * `Hub_Share Post`: labels, up to 450 characters, an optional photo, and
 * Share Post. The post is kept on this device only. Signed out, it
 * opens Sign up first and comes back here.
 */
export function SharePage() {
  const account = useAccount();
  const navigate = useNavigate();
  const location = useLocation();
  const textId = useId();
  const [labels, setLabels] = useState<HubLabel[]>([]);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [error, setError] = useState<string>();
  const [photoMessage, setPhotoMessage] = useState('');
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!account) return <Navigate to="/account" replace state={{ from: '/hub/share' }} />;
  const author = account.name;

  const goBack = () => (location.key === 'default' ? navigate('/hub') : navigate(-1));

  function toggleLabel(label: HubLabel, on: boolean) {
    setLabels((current) =>
      on
        ? HUB_LABELS.filter((l) => l === label || current.includes(l))
        : current.filter((l) => l !== label),
    );
  }

  async function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const shrunk = await shrinkPhoto(file);
    if (shrunk) {
      setPhoto(shrunk);
      setPhotoMessage('Photo added.');
    } else {
      setPhotoMessage('That photo couldn’t be opened. Try another one.');
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) {
      setError('Write something to share.');
      textRef.current?.focus();
      return;
    }
    try {
      const post = addPost({ authorName: author, text, labels, photo });
      navigate(`/hub/posts/${post.id}`, { replace: true, state: 'shared' });
    } catch (problem) {
      if (!(problem instanceof HubStorageFullError)) throw problem;
      setError(
        photo
          ? 'There’s no room on this device for that photo. Remove it, or try a smaller one.'
          : 'There’s no room left on this device for another post.',
      );
      textRef.current?.focus();
    }
  }

  return (
    <main className={styles.page}>
      <ScreenHeader title="Share" onBack={goBack} />
      <div className={styles.author}>
        <Avatar name={author} photo={profilePhotoSrc(account)} size="md" />
        <span className={styles.shareAuthor}>{author}</span>
      </div>

      <form className={styles.shareForm} noValidate onSubmit={submit}>
        <fieldset className={styles.labelPicker}>
          <legend className="visually-hidden">Add a label</legend>
          {HUB_LABELS.map((label) => (
            <FilterChip
              key={label}
              icon="add-circle"
              selected={labels.includes(label)}
              onSelectedChange={(on) => toggleLabel(label, on)}
            >
              {labelText[label]}
            </FilterChip>
          ))}
        </fieldset>

        <div className={styles.writeBox}>
          <label htmlFor={textId} className="visually-hidden">
            Write something
          </label>
          <textarea
            id={textId}
            ref={textRef}
            className={styles.textArea}
            placeholder="Write something"
            maxLength={POST_MAX_LENGTH}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (error) setError(undefined);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${textId}-count${error ? ` ${textId}-error` : ''}`}
          />
          <p id={`${textId}-count`} className={styles.counter}>
            <span aria-hidden="true">
              {text.length}/{POST_MAX_LENGTH}
            </span>
            <span className="visually-hidden">
              {text.length} of {POST_MAX_LENGTH} characters
            </span>
          </p>
        </div>
        {error && (
          <p id={`${textId}-error`} className={styles.error}>
            <Icon name="warning" size="sm" />
            {error}
          </p>
        )}

        {photo ? (
          <div className={styles.photoPreview}>
            <img src={photo} alt="Added to your post" className={styles.previewImage} />
            <Button
              variant="secondary"
              size="small"
              icon="delete"
              onClick={() => {
                setPhoto(undefined);
                setPhotoMessage('Photo removed.');
              }}
            >
              Remove photo
            </Button>
          </div>
        ) : (
          <Button
            variant="secondary"
            size="small"
            icon="attach"
            className={styles.addMedia}
            onClick={() => fileRef.current?.click()}
          >
            Add Media
          </Button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="visually-hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => void pickPhoto(event)}
        />
        <p role="status" className={styles.status}>
          {photoMessage}
        </p>

        <div className={styles.shareAction}>
          <Button type="submit" fullWidth>
            Share Post
          </Button>
        </div>
      </form>
    </main>
  );
}
