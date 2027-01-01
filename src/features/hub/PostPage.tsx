import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '@/design-system/components/Avatar';
import { Button, ButtonLink } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import { IconButton } from '@/design-system/components/IconButton';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { Sheet } from '@/design-system/components/Sheet';
import { Toast } from '@/design-system/components/Toast';
import {
  addComment,
  COMMENT_MAX_LENGTH,
  deleteComment,
  deletePost,
  toggleLike,
  toggleSave,
} from '@/lib/hub';
import { formatPostDate, useHubPosts } from './hubPosts';
import { PostActions, PostLabels } from './PostCard';
import { useSignInGate } from './useSignInGate';
import styles from './Hub.module.css';

/**
 * `Hub_Post`: one post in full, with its photo, likes, saves and comments.
 * Comments and your own posts can be deleted; they live on this device.
 */
export function PostPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { posts } = useHubPosts();
  const post = posts.find((item) => item.id === id);
  const { gate, prompt } = useSignInGate();
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState(
    location.state === 'shared' ? 'Your post is shared. In the demo only you can see it.' : '',
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  // "512 comments" links here with #comments (from a card) or #comment-box
  // (on this page): scroll there, and put the cursor in the comment box.
  useEffect(() => {
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    target?.scrollIntoView({ block: 'start' });
    if (target instanceof HTMLTextAreaElement) target.focus();
  }, [location.hash]);

  const goBack = () => (location.key === 'default' ? navigate('/hub') : navigate(-1));

  if (!post) {
    return (
      <main className={styles.page}>
        <ScreenHeader title="Post not found" onBack={goBack} />
        <EmptyState>
          <p>This post isn’t here any more. It may have been deleted on this device.</p>
          <ButtonLink to="/hub">Go to the Hub</ButtonLink>
        </EmptyState>
      </main>
    );
  }
  const current = post;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!comment.trim()) {
      setError('Write a comment first.');
      commentRef.current?.focus();
      return;
    }
    gate((account) => {
      addComment({ postId: current.id, authorName: account.name, text: comment });
      setComment('');
      setError(undefined);
      setStatus('Comment added.');
    });
  }

  function removePost() {
    deletePost(current.id);
    navigate('/hub?tab=activities', { replace: true });
  }

  return (
    <main className={styles.page}>
      <ScreenHeader title="Post" onBack={goBack} />
      <article className={styles.postFull} aria-labelledby="post-author">
        <div className={styles.author}>
          <Avatar name={current.authorName} photo={current.authorPhoto} size="md" />
          <div>
            <p id="post-author" className={styles.authorName}>
              {current.authorName}
              {current.mine && ' (you)'}
            </p>
            <p className={styles.muted}>{formatPostDate(current.postedAt)}</p>
          </div>
        </div>
        <PostLabels post={current} />
        <p className={styles.postFullText}>{current.text}</p>
        {current.photo && (
          <img src={current.photo.src} alt={current.photo.alt} className={styles.postFullPhoto} />
        )}
        <PostActions
          post={current}
          commentsTo="#comment-box"
          onToggleLike={(item) => gate(() => toggleLike(item.id))}
          onToggleSave={(item) => gate(() => toggleSave(item.id))}
        />
        {current.mine && (
          <Button
            variant="secondary"
            size="small"
            icon="delete"
            onClick={() => setConfirmDelete(true)}
          >
            Delete post
          </Button>
        )}
      </article>

      <section id="comments" aria-labelledby="comments-heading" className={styles.stack}>
        <h2 id="comments-heading" className={styles.sectionTitle}>
          Comments ({current.comments.length})
        </h2>
        {current.comments.length === 0 && <p className={styles.muted}>No comments yet.</p>}
        {current.comments.length > 0 && (
          <ul className={styles.comments}>
            {current.comments.map((item) => (
              <li key={item.id} className={styles.comment}>
                <Avatar name={item.authorName} photo={item.authorPhoto} size="sm" />
                <div className={styles.commentBody}>
                  <p className={styles.authorName}>{item.authorName}</p>
                  <p>{item.text}</p>
                </div>
                {item.mine && (
                  <IconButton
                    icon="delete"
                    label="Delete your comment"
                    onClick={() => {
                      deleteComment(item.id);
                      setStatus('Comment deleted.');
                    }}
                  />
                )}
              </li>
            ))}
          </ul>
        )}

        <form className={styles.commentForm} noValidate onSubmit={submit}>
          <label htmlFor="comment-box" className={styles.fieldLabel}>
            Add a comment
          </label>
          <textarea
            id="comment-box"
            ref={commentRef}
            className={styles.textArea}
            rows={3}
            maxLength={COMMENT_MAX_LENGTH}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'comment-error' : undefined}
          />
          {error && (
            <p id="comment-error" className={styles.error}>
              <Icon name="warning" size="sm" />
              {error}
            </p>
          )}
          <Button type="submit" fullWidth icon="send">
            Send
          </Button>
        </form>
      </section>
      <Toast message={status} onDismiss={() => setStatus('')} />

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete this post?">
        <p>It’s removed from this device with its comments. This can’t be undone.</p>
        <div className={styles.sheetActions}>
          <Button fullWidth onClick={removePost}>
            Delete post
          </Button>
          <Button variant="secondary" fullWidth onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
        </div>
      </Sheet>
      {prompt}
    </main>
  );
}
