import { figmaImage } from '@/lib/images';
import { createLocalStore, isRecord } from '@/lib/localStore';

/**
 * The demo account. Only a name, an email and a made-up user ID are
 * kept, on this device. Passwords are checked for length and then forgotten:
 * nothing is sent anywhere and no password is ever stored.
 */
export interface Account {
  readonly name: string;
  readonly email: string;
  /** Shown on Settings, as in the frame ("USR12345"). */
  readonly userId: string;
  /**
   * Profile picture: one of the app's own ("avatars/demo-user"), or a
   * photo from this device as a data URL. Missing or '' (removed): initials.
   */
  readonly photo?: string;
  /** Signed in with "Try the demo account". */
  readonly demo: boolean;
}

/** The fictional person behind "Try the demo account". */
export const DEMO_ACCOUNT: Account = {
  name: 'Ivy Moss',
  email: 'ivy.moss@example.com',
  userId: 'USR12345',
  photo: 'avatars/demo-user',
  demo: true,
};

/** The code "sent" by Forgot password. No email goes out, so the screen shows it. */
export const DEMO_RESET_CODE = '8246';

export const PASSWORD_MIN_LENGTH = 8;

/** One of the app's pictures, or a photo kept on this device. */
const isProfilePhoto = (value: unknown): value is string =>
  typeof value === 'string' && /^(data:image\/|[a-z-]+\/[a-z0-9-]+$|$)/.test(value);

/** A saved account, or null when what's saved isn't one. */
export function parseAccount(raw: unknown): Account | null {
  if (!isRecord(raw)) return null;
  const { name, email, userId, demo, photo } = raw;
  if (typeof name !== 'string' || typeof email !== 'string' || typeof userId !== 'string') {
    return null;
  }
  return {
    name,
    email,
    userId,
    demo: demo === true,
    ...(isProfilePhoto(photo)
      ? { photo }
      : // Demo accounts saved before profile pictures get the demo picture too.
        demo === true && { photo: DEMO_ACCOUNT.photo }),
  };
}

const accountStore = createLocalStore<Account | null>('plant-id:account', parseAccount, null);

export const getAccount = accountStore.get;
export const onAccountChange = accountStore.subscribe;
/** React hook: the signed-in account, or null. */
export const useAccount = accountStore.use;

export function signInDemo(): Account {
  accountStore.set(DEMO_ACCOUNT);
  return DEMO_ACCOUNT;
}

/** Log in or create an account with any email. The name defaults to one made from the email. */
export function signIn({ email, name }: { email: string; name?: string | undefined }): Account {
  const account: Account = {
    name: name?.trim() || nameFromEmail(email),
    email: email.trim(),
    userId: newUserId(),
    demo: false,
  };
  accountStore.set(account);
  return account;
}

export function updateAccount(changes: Pick<Account, 'name' | 'email'>): void {
  accountStore.update((current) =>
    current ? { ...current, name: changes.name.trim(), email: changes.email.trim() } : current,
  );
}

/** Sets the profile picture; undefined goes back to initials. */
export function setProfilePhoto(photo: string | undefined): void {
  accountStore.update((current) => current && { ...current, photo: photo ?? '' });
}

/** The address of the account's picture, or undefined when it shows initials. */
export function profilePhotoSrc(account: Account | null): string | undefined {
  if (!account?.photo) return undefined;
  return account.photo.startsWith('data:') ? account.photo : figmaImage(account.photo);
}

export function signOut(): void {
  accountStore.reset();
}

/** "ivy.moss_22@example.com" → "Ivy Moss". */
export function nameFromEmail(email: string): string {
  const local = email.trim().split('@')[0] ?? '';
  const words = local
    .split(/[._\-+\d]+/)
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase() + word.slice(1).toLowerCase());
  return words.join(' ') || 'Plant lover';
}

function newUserId(): string {
  const digits = Math.floor(10_000 + Math.random() * 90_000);
  return `USR${digits}`;
}

/** Problems with what was typed, in words, or undefined when it's fine. */
export function emailProblem(email: string): string | undefined {
  const value = email.trim();
  if (!value) return 'Enter your email address.';
  // Anything shaped like name@place.tld; the demo never sends mail.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Enter an email address like name@example.com.';
  }
  return undefined;
}

export function passwordProblem(password: string): string | undefined {
  if (!password) return 'Enter a password.';
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  return undefined;
}
