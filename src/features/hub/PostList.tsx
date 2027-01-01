import { EmptyState } from '@/design-system/components/EmptyState';
import { PostCard } from './PostCard';
import type { HubPostView } from './hubPosts';
import styles from './Hub.module.css';

export type PostListProps = {
  posts: readonly HubPostView[];
  label: string;
  onToggleLike: (post: HubPostView) => void;
  onToggleSave: (post: HubPostView) => void;
};

/** A list of post cards, or a picture and a short note when there are none. */
export function PostList({ posts, label, onToggleLike, onToggleSave }: PostListProps) {
  if (posts.length === 0) {
    return (
      <EmptyState>
        <p>No posts here yet.</p>
      </EmptyState>
    );
  }
  return (
    <ul className={styles.list} aria-label={label}>
      {posts.map((post) => (
        <li key={post.id}>
          <PostCard post={post} onToggleLike={onToggleLike} onToggleSave={onToggleSave} />
        </li>
      ))}
    </ul>
  );
}
