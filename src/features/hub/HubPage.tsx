import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, SearchStatus } from '@/design-system/components/EmptyState';
import { Icon } from '@/design-system/components/Icon';
import { SearchField } from '@/design-system/components/SearchField';
import { Tabs } from '@/design-system/components/Tabs';
import { blogPosts } from '@/data/hub';
import { tipForDate } from '@/data/dailyTips';
import { toggleLike, toggleSave } from '@/lib/hub';
import { figmaImage } from '@/lib/images';
import { BlogCard } from './BlogCard';
import { latestActivity, matchesBlog, matchesPost, useHubPosts } from './hubPosts';
import type { HubPostView } from './hubPosts';
import { PostList } from './PostList';
import { useSignInGate } from './useSignInGate';
import styles from './Hub.module.css';

const TABS = ['all', 'blog', 'posts', 'qa', 'activities'] as const;
type HubTab = (typeof TABS)[number];
const isTab = (value: string | null): value is HubTab =>
  value !== null && (TABS as readonly string[]).includes(value);

export type HubPageProps = {
  /** For tests; defaults to the device clock. */
  now?: Date;
};

/**
 * Green Hub (`Hub`, `Hub_Avtivities`): search, Share, and the All / Blog /
 * Posts / Q&A / Activities tabs. A demo with fictional people: what you
 * do here stays on this device. The open tab is kept in the address
 * (?tab=posts), so Back from a post returns to it.
 */
export function HubPage({ now = new Date() }: HubPageProps) {
  const { hub, posts } = useHubPosts();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get('tab');
  const tab: HubTab = isTab(tabParam) ? tabParam : 'all';
  const [query, setQuery] = useState('');
  const { gate, prompt } = useSignInGate();

  const like = (post: HubPostView) => gate(() => toggleLike(post.id));
  const save = (post: HubPostView) => gate(() => toggleSave(post.id));
  const list = (items: readonly HubPostView[], label: string) => (
    <PostList posts={items} label={label} onToggleLike={like} onToggleSave={save} />
  );

  const myPosts = posts.filter((post) => post.mine);
  const activityRows = [
    { to: '/hub/activity/mine', label: 'My Posts', icon: 'user-single', count: myPosts.length },
    {
      to: '/hub/activity/liked',
      label: 'Liked',
      icon: 'heart',
      count: Object.keys(hub.liked).length,
    },
    {
      to: '/hub/activity/saved',
      label: 'Saved',
      icon: 'bookmark',
      count: Object.keys(hub.saved).length,
    },
  ] as const;
  const latest = latestActivity(hub, posts);

  const tabs = [
    {
      id: 'all',
      label: 'All',
      content: (
        <div className={styles.stack}>
          <section className={styles.tip} aria-labelledby="hub-tip-heading">
            <img
              src={figmaImage('home/daily-tips')}
              alt=""
              className={styles.tipPhoto}
              decoding="async"
            />
            <h2 id="hub-tip-heading" className={styles.tipLabel}>
              Daily Tips
            </h2>
            <p className={styles.tipText}>{tipForDate(now)}</p>
          </section>
          <section aria-labelledby="hub-blog-heading">
            <h2 id="hub-blog-heading" className={styles.sectionTitle}>
              Latest Blog Posts
            </h2>
            <ul className={styles.blogRow}>
              {blogPosts.map((post) => (
                <li key={post.id}>
                  <BlogCard post={post} />
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="hub-feed-heading">
            <h2 id="hub-feed-heading" className={styles.sectionTitle}>
              Feed
            </h2>
            {list(posts, 'Feed')}
          </section>
        </div>
      ),
    },
    {
      id: 'blog',
      label: 'Blog',
      content: (
        <ul className={styles.list} aria-label="Blog posts">
          {blogPosts.map((post) => (
            <li key={post.id}>
              <BlogCard post={post} wide />
            </li>
          ))}
        </ul>
      ),
    },
    { id: 'posts', label: 'Posts', content: list(posts, 'Posts') },
    {
      id: 'qa',
      label: 'Q&A',
      content: list(
        posts.filter((post) => post.labels.includes('qa')),
        'Questions and answers',
      ),
    },
    {
      id: 'activities',
      label: 'Activities',
      content: (
        <div className={styles.stack}>
          <ul className={styles.list} aria-label="Your activity">
            {activityRows.map((row) => (
              <li key={row.to}>
                <Link to={row.to} className={styles.activityRow}>
                  <Icon name={row.icon} size="row" />
                  <span className={styles.activityLabel}>{row.label}</span>
                  <span className={styles.muted}>{row.count}</span>
                  <Icon name="chevron-right" size="row" className={styles.chevron} />
                </Link>
              </li>
            ))}
          </ul>
          <section aria-labelledby="hub-latest-heading">
            <h2 id="hub-latest-heading" className={styles.sectionTitle}>
              Latest Activities
            </h2>
            {latest.length > 0 ? (
              list(latest, 'Latest activities')
            ) : (
              <EmptyState>
                <p>Posts you like, save, comment on or share show up here.</p>
              </EmptyState>
            )}
          </section>
        </div>
      ),
    },
  ];

  const search = query.trim();
  const foundPosts = search ? posts.filter((post) => matchesPost(post, search)) : [];
  const foundBlog = search ? blogPosts.filter((post) => matchesBlog(post, search)) : [];

  return (
    <div className={styles.hub}>
      <h1 className={styles.title}>Green Hub</h1>
      <div className={styles.toolbar}>
        <form role="search" className={styles.search} onSubmit={(event) => event.preventDefault()}>
          <SearchField
            label="Search in Hub"
            placeholder="Search in Hub"
            value={query}
            onValueChange={setQuery}
          />
        </form>
        <Link to="/hub/share" className={styles.shareLink}>
          <Icon name="add-circle" size="row" />
          Share
        </Link>
      </div>
      <p className={styles.demo}>
        <Icon name="info" size="sm" />A demo community with fictional people. What you do here stays
        on this device.
      </p>

      {search ? (
        <div className={styles.stack}>
          <SearchStatus none={foundPosts.length + foundBlog.length === 0}>
            {searchSummary(foundPosts.length, foundBlog.length, search)}
          </SearchStatus>
          {foundBlog.length > 0 && (
            <ul className={styles.list} aria-label="Matching blog posts">
              {foundBlog.map((post) => (
                <li key={post.id}>
                  <BlogCard post={post} wide />
                </li>
              ))}
            </ul>
          )}
          {foundPosts.length > 0 && list(foundPosts, 'Matching posts')}
        </div>
      ) : (
        <Tabs
          label="Hub sections"
          items={tabs}
          selectedId={tab}
          onSelectedChange={(id) => setParams(id === 'all' ? {} : { tab: id }, { replace: true })}
        />
      )}
      {prompt}
    </div>
  );
}

function searchSummary(posts: number, blog: number, query: string): string {
  if (posts + blog === 0) return `Nothing in the Hub matches “${query}”.`;
  const parts = [
    posts > 0 && (posts === 1 ? '1 post' : `${posts} posts`),
    blog > 0 && (blog === 1 ? '1 blog post' : `${blog} blog posts`),
  ].filter(Boolean);
  return `${parts.join(' and ')} match “${query}”`;
}
