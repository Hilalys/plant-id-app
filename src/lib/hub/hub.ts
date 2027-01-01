import { createLocalStore, isRecord } from '@/lib/localStore';

/**
 * What someone does in the Hub demo: likes, saves, comments and their
 * own posts. Kept on this device only; nothing is sent anywhere. The sample
 * posts themselves are static data in `src/data/hub`.
 */
export type HubLabel = 'qa' | 'tips' | 'help';
export const HUB_LABELS: readonly HubLabel[] = ['qa', 'tips', 'help'];

/** The longest post, as in the Share frame (0/450). */
export const POST_MAX_LENGTH = 450;
export const COMMENT_MAX_LENGTH = 300;

export interface HubComment {
  readonly id: string;
  readonly postId: string;
  readonly authorName: string;
  readonly text: string;
  readonly createdAt: number;
}

export interface MyPost {
  readonly id: string;
  readonly authorName: string;
  readonly text: string;
  readonly labels: readonly HubLabel[];
  /** A small JPEG data URL, so it fits in this device's storage. */
  readonly photo?: string | undefined;
  readonly createdAt: number;
}

export interface HubState {
  /** Post id → when it was liked. */
  readonly liked: Readonly<Record<string, number>>;
  readonly saved: Readonly<Record<string, number>>;
  readonly comments: readonly HubComment[];
  /** Newest first. */
  readonly posts: readonly MyPost[];
}

const empty: HubState = { liked: {}, saved: {}, comments: [], posts: [] };

const isLabel = (value: unknown): value is HubLabel =>
  typeof value === 'string' && (HUB_LABELS as readonly string[]).includes(value);

function parseTimes(raw: unknown): Record<string, number> {
  if (!isRecord(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter((entry): entry is [string, number] => typeof entry[1] === 'number'),
  );
}

function parseComment(raw: unknown): HubComment | undefined {
  if (!isRecord(raw)) return undefined;
  const { id, postId, authorName, text, createdAt } = raw;
  if (
    typeof id !== 'string' ||
    typeof postId !== 'string' ||
    typeof authorName !== 'string' ||
    typeof text !== 'string' ||
    typeof createdAt !== 'number'
  ) {
    return undefined;
  }
  return { id, postId, authorName, text, createdAt };
}

function parsePost(raw: unknown): MyPost | undefined {
  if (!isRecord(raw)) return undefined;
  const { id, authorName, text, labels, photo, createdAt } = raw;
  if (
    typeof id !== 'string' ||
    typeof authorName !== 'string' ||
    typeof text !== 'string' ||
    typeof createdAt !== 'number'
  ) {
    return undefined;
  }
  return {
    id,
    authorName,
    text,
    labels: Array.isArray(labels) ? labels.filter(isLabel) : [],
    photo: typeof photo === 'string' && photo.startsWith('data:image/') ? photo : undefined,
    createdAt,
  };
}

export function parseHubState(raw: unknown): HubState {
  if (!isRecord(raw)) return empty;
  const list = <T>(value: unknown, parse: (item: unknown) => T | undefined): T[] =>
    Array.isArray(value) ? value.map(parse).filter((item): item is T => item !== undefined) : [];
  return {
    liked: parseTimes(raw.liked),
    saved: parseTimes(raw.saved),
    comments: list(raw.comments, parseComment),
    posts: list(raw.posts, parsePost),
  };
}

const store = createLocalStore('plant-id:hub', parseHubState, empty);

export const getHub = store.get;
/** React hook: the Hub activity on this device. */
export const useHub = store.use;

function without(times: Readonly<Record<string, number>>, id: string) {
  return Object.fromEntries(Object.entries(times).filter(([key]) => key !== id));
}

function toggleTime(times: Readonly<Record<string, number>>, id: string, now: number) {
  return id in times ? without(times, id) : { ...times, [id]: now };
}

export function toggleLike(postId: string, now = Date.now()): void {
  store.update((state) => ({ ...state, liked: toggleTime(state.liked, postId, now) }));
}

export function toggleSave(postId: string, now = Date.now()): void {
  store.update((state) => ({ ...state, saved: toggleTime(state.saved, postId, now) }));
}

export function addComment(
  comment: Pick<HubComment, 'postId' | 'authorName' | 'text'>,
  now = Date.now(),
): HubComment {
  const saved: HubComment = {
    ...comment,
    text: comment.text.trim().slice(0, COMMENT_MAX_LENGTH),
    id: newId(),
    createdAt: now,
  };
  store.update((state) => ({ ...state, comments: [...state.comments, saved] }));
  return saved;
}

export function deleteComment(id: string): void {
  store.update((state) => ({
    ...state,
    comments: state.comments.filter((comment) => comment.id !== id),
  }));
}

/** Thrown when this device has no room left for a post (usually its photo). */
export class HubStorageFullError extends Error {
  constructor() {
    super('There is no room left on this device for that post.');
    this.name = 'HubStorageFullError';
  }
}

/**
 * Adds a post of your own, newest first. Throws HubStorageFullError when it
 * can't be kept (localStorage is full), so the screen can say so.
 */
export function addPost(
  post: Pick<MyPost, 'authorName' | 'text' | 'labels' | 'photo'>,
  now = Date.now(),
  storage: Storage | undefined = safeStorage(),
): MyPost {
  const saved: MyPost = {
    ...post,
    text: post.text.trim().slice(0, POST_MAX_LENGTH),
    id: `mine-${newId()}`,
    createdAt: now,
  };
  const next: HubState = { ...getHub(), posts: [saved, ...getHub().posts] };
  try {
    storage?.setItem('plant-id:hub', JSON.stringify(next));
  } catch {
    throw new HubStorageFullError();
  }
  store.set(next);
  return saved;
}

/** Removes your post with its likes, saves and comments. */
export function deletePost(id: string): void {
  store.update((state) => ({
    liked: without(state.liked, id),
    saved: without(state.saved, id),
    comments: state.comments.filter((comment) => comment.postId !== id),
    posts: state.posts.filter((post) => post.id !== id),
  }));
}

/** Forgets everything done in the Hub on this device (Delete Account). */
export function clearHub(): void {
  store.reset();
}

export function isMyPost(id: string): boolean {
  return id.startsWith('mine-');
}

function newId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function safeStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
