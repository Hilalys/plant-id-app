import { useMemo } from 'react';
import { getBlogPost, personPhoto, samplePosts } from '@/data/hub';
import type { BlogPost } from '@/data/hub';
import { getPlant, plantPhoto } from '@/data/plants';
import { profilePhotoSrc, useAccount } from '@/lib/account';
import { useHub } from '@/lib/hub';
import type { HubLabel, HubState } from '@/lib/hub';
import { figmaImage } from '@/lib/images';

export interface CommentView {
  readonly id: string;
  readonly authorName: string;
  readonly authorPhoto: string | undefined;
  readonly text: string;
  /** Written on this device, so it can be deleted. */
  readonly mine: boolean;
}

/** A Hub post as the screens show it: a sample post or one of yours, with your likes and saves. */
export interface HubPostView {
  readonly id: string;
  readonly authorName: string;
  readonly authorPhoto: string | undefined;
  readonly labels: readonly HubLabel[];
  readonly text: string;
  readonly photo?: { readonly src: string; readonly alt: string } | undefined;
  readonly likeCount: number;
  readonly liked: boolean;
  readonly saved: boolean;
  /** You commented on it. */
  readonly commented: boolean;
  readonly comments: readonly CommentView[];
  readonly postedAt: number;
  readonly mine: boolean;
}

export const labelText: Record<HubLabel, string> = { qa: 'Q&A', tips: 'Tips', help: 'Help' };

/** Your posts first, newest first, then the sample posts, newest first. */
export function buildPosts(hub: HubState, myPhoto?: string): HubPostView[] {
  const myComments = (postId: string): CommentView[] =>
    hub.comments
      .filter((comment) => comment.postId === postId)
      .map((comment) => ({ ...comment, authorPhoto: myPhoto, mine: true }));
  const commented = new Set(hub.comments.map((comment) => comment.postId));

  const mine = hub.posts.map((post): HubPostView => ({
    id: post.id,
    authorName: post.authorName,
    authorPhoto: myPhoto,
    labels: post.labels,
    text: post.text,
    photo: post.photo ? { src: post.photo, alt: 'Shared with this post' } : undefined,
    likeCount: post.id in hub.liked ? 1 : 0,
    liked: post.id in hub.liked,
    saved: post.id in hub.saved,
    commented: commented.has(post.id),
    comments: myComments(post.id),
    postedAt: post.createdAt,
    mine: true,
  }));

  const samples = samplePosts.map((post): HubPostView => {
    const plant = post.plantId ? getPlant(post.plantId) : undefined;
    const photo = plant ? plantPhoto(plant) : undefined;
    return {
      id: post.id,
      authorName: post.authorName,
      authorPhoto: personPhoto(post.authorName),
      labels: post.labels,
      text: post.text,
      photo: photo ? { src: photo.src, alt: post.photoAlt ?? plant?.commonName ?? '' } : undefined,
      likeCount: post.likes + (post.id in hub.liked ? 1 : 0),
      liked: post.id in hub.liked,
      saved: post.id in hub.saved,
      commented: commented.has(post.id),
      comments: [
        ...post.comments.map((comment) => ({
          ...comment,
          authorPhoto: personPhoto(comment.authorName),
          mine: false,
        })),
        ...myComments(post.id),
      ],
      postedAt: new Date(`${post.postedOn}T09:00:00`).getTime(),
      mine: false,
    };
  });

  return [...mine, ...samples];
}

/** React hook: every Hub post, with this device's likes, saves and comments. */
export function useHubPosts() {
  const hub = useHub();
  const myPhoto = profilePhotoSrc(useAccount());
  return useMemo(() => ({ hub, posts: buildPosts(hub, myPhoto) }), [hub, myPhoto]);
}

/**
 * Posts you liked, saved, commented on or wrote, most recent first
 * (Activities › Latest Activities).
 */
export function latestActivity(hub: HubState, posts: readonly HubPostView[]): HubPostView[] {
  const lastTouched = new Map<string, number>();
  const touch = (id: string, at: number) =>
    lastTouched.set(id, Math.max(lastTouched.get(id) ?? 0, at));
  Object.entries(hub.liked).forEach(([id, at]) => touch(id, at));
  Object.entries(hub.saved).forEach(([id, at]) => touch(id, at));
  hub.comments.forEach((comment) => touch(comment.postId, comment.createdAt));
  hub.posts.forEach((post) => touch(post.id, post.createdAt));
  return posts
    .filter((post) => lastTouched.has(post.id))
    .sort((a, b) => (lastTouched.get(b.id) ?? 0) - (lastTouched.get(a.id) ?? 0));
}

/** True when the post's text, author or labels contain every word searched for. */
export function matchesPost(post: HubPostView, query: string): boolean {
  return matchesWords(
    `${post.text} ${post.authorName} ${post.labels.map((label) => labelText[label]).join(' ')}`,
    query,
  );
}

export function matchesBlog(post: BlogPost, query: string): boolean {
  return matchesWords(`${post.title} ${post.summary} ${post.authorName}`, query);
}

function matchesWords(text: string, query: string): boolean {
  const haystack = text.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

/** 2048 → "2K", 1500 → "1.5K", 91 → "91" (as in the frame). */
export function formatCount(count: number): string {
  if (count < 1000) return String(count);
  const thousands = Math.floor(count / 100) / 10;
  return `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}K`;
}

/** "18 Dec", or "Today". */
export function formatPostDate(time: number, now = Date.now()): string {
  const date = new Date(time);
  if (date.toDateString() === new Date(now).toDateString()) return 'Today';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date);
}

/** The picture at the top of a blog post: a credited plant photo, or one of Hilal's images. */
export function blogImage(post: BlogPost): string | undefined {
  if ('figmaImage' in post.image) return figmaImage(post.image.figmaImage);
  const plant = getPlant(post.image.plantId);
  return plant ? plantPhoto(plant)?.src : undefined;
}

export { getBlogPost };
