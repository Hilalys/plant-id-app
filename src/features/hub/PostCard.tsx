import { Link } from 'react-router-dom';
import { Avatar } from '@/design-system/components/Avatar';
import { Icon } from '@/design-system/components/Icon';
import { formatCount, labelText } from './hubPosts';
import type { HubPostView } from './hubPosts';
import styles from './Hub.module.css';

export type PostActionsProps = {
  post: HubPostView;
  onToggleLike: (post: HubPostView) => void;
  onToggleSave: (post: HubPostView) => void;
  /** Where the comment count goes: the post page, or its comment box when already there. */
  commentsTo?: string | undefined;
};

/** The labels under a post's author ("Q&A", "Help"). Words, so color isn't the only signal. */
export function PostLabels({ post }: { post: HubPostView }) {
  if (post.labels.length === 0) return null;
  return (
    <ul className={styles.labels} aria-label="Labels">
      {post.labels.map((label) => (
        <li key={label} className={styles.label} data-label={label}>
          {labelText[label]}
        </li>
      ))}
    </ul>
  );
}

/**
 * Like, comments and save, as in the frame (♡ 2K  ▢ 512  ⌑). Gray until you
 * use them; then the heart is red, the others green. The filled icon
 * says it too, so color isn't the only signal.
 */
export function PostActions({ post, onToggleLike, onToggleSave, commentsTo }: PostActionsProps) {
  const comments = post.comments.length;
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={`${styles.action} ${styles.like}`}
        aria-pressed={post.liked}
        aria-label={`Like, ${post.likeCount === 1 ? '1 like' : `${formatCount(post.likeCount)} likes`}`}
        onClick={() => onToggleLike(post)}
      >
        <Icon name={post.liked ? 'heart-filled' : 'heart'} size="sm" />
        <span aria-hidden="true">{formatCount(post.likeCount)}</span>
      </button>
      <Link
        to={commentsTo ?? `/hub/posts/${post.id}#comments`}
        className={post.commented ? `${styles.action} ${styles.commented}` : styles.action}
        aria-label={`${comments === 1 ? '1 comment' : `${formatCount(comments)} comments`}${post.commented ? ', including yours' : ''}`}
      >
        <Icon name="comment-square" size="sm" />
        <span aria-hidden="true">{formatCount(comments)}</span>
      </Link>
      <button
        type="button"
        className={styles.action}
        aria-pressed={post.saved}
        aria-label="Save"
        onClick={() => onToggleSave(post)}
      >
        <Icon name={post.saved ? 'bookmark-filled' : 'bookmark'} size="sm" />
      </button>
    </div>
  );
}

/**
 * A post in the Feed, Posts and Q&A lists (`Hub`, Posts tab): author,
 * labels, two lines of text, the photo on the right, and the actions. The
 * text is the link to the post; the whole card is its tap area.
 */
export function PostCard(props: PostActionsProps) {
  const { post } = props;
  return (
    <article className={styles.post}>
      <div className={styles.postMain}>
        <div className={styles.author}>
          <Avatar name={post.authorName} photo={post.authorPhoto} size="sm" />
          <span className={styles.authorName}>
            {post.mine ? `${post.authorName} (you)` : post.authorName}
          </span>
          <PostLabels post={post} />
        </div>
        <p className={styles.postText}>
          <Link to={`/hub/posts/${post.id}`} className={styles.postLink}>
            {post.text}
          </Link>
        </p>
        <PostActions {...props} />
      </div>
      {post.photo && (
        // Decorative here: the post page describes it.
        <img
          src={post.photo.src}
          alt=""
          className={styles.postPhoto}
          loading="lazy"
          decoding="async"
        />
      )}
    </article>
  );
}
