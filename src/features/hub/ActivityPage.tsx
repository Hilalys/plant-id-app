import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { toggleLike, toggleSave } from '@/lib/hub';
import { useHubPosts } from './hubPosts';
import type { HubPostView } from './hubPosts';
import { PostList } from './PostList';
import { useSignInGate } from './useSignInGate';
import styles from './Hub.module.css';

const kinds = {
  mine: {
    title: 'My Posts',
    filter: (post: HubPostView) => post.mine,
    empty: 'You haven’t shared anything yet.',
  },
  liked: {
    title: 'Liked',
    filter: (post: HubPostView) => post.liked,
    empty: 'Posts you like show up here.',
  },
  saved: {
    title: 'Saved',
    filter: (post: HubPostView) => post.saved,
    empty: 'Save posts to read them again later.',
  },
} as const;

export type ActivityKind = keyof typeof kinds;
const isActivityKind = (value: string | undefined): value is ActivityKind =>
  value !== undefined && value in kinds;

/** Activities › My Posts, Liked and Saved (`Hub_Avtivities`). */
export function ActivityPage() {
  const { kind } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { posts } = useHubPosts();
  const { gate, prompt } = useSignInGate();
  const goBack = () =>
    location.key === 'default' ? navigate('/hub?tab=activities') : navigate(-1);

  if (!isActivityKind(kind)) {
    return (
      <main className={styles.page}>
        <ScreenHeader title="Page not found" onBack={goBack} />
        <EmptyState>
          <p>There’s no list at this address. The link may be mistyped.</p>
          <ButtonLink to="/hub?tab=activities">Go to Activities</ButtonLink>
        </EmptyState>
      </main>
    );
  }
  const { title, filter, empty } = kinds[kind];
  const shown = posts.filter(filter);

  return (
    <main className={styles.page}>
      <ScreenHeader title={title} onBack={goBack} />
      {shown.length > 0 ? (
        <PostList
          posts={shown}
          label={title}
          onToggleLike={(post) => gate(() => toggleLike(post.id))}
          onToggleSave={(post) => gate(() => toggleSave(post.id))}
        />
      ) : (
        <EmptyState>
          <p>{empty}</p>
          {kind === 'mine' && <ButtonLink to="/hub/share">Share a post</ButtonLink>}
        </EmptyState>
      )}
      {prompt}
    </main>
  );
}
