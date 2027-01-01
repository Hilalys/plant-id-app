import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { blogPosts, samplePosts } from '@/data/hub';
import { signInDemo, signOut } from '@/lib/account';
import { addPost, clearHub, getHub, toggleLike } from '@/lib/hub';
import { axeViolations } from '@/test/axe';
import { ActivityPage } from './ActivityPage';
import { BlogPostPage } from './BlogPostPage';
import { buildPosts, formatCount, latestActivity } from './hubPosts';
import { HubPage } from './HubPage';
import { PostPage } from './PostPage';
import { SharePage } from './SharePage';

vi.mock('@/lib/hub/photo', () => ({
  shrinkPhoto: vi.fn(() => Promise.resolve('data:image/jpeg;base64,AAAA')),
}));

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/hub', element: <HubPage now={new Date(2026, 11, 19)} /> },
      { path: '/hub/share', element: <SharePage /> },
      { path: '/hub/posts/:id', element: <PostPage /> },
      { path: '/hub/blog/:id', element: <BlogPostPage /> },
      { path: '/hub/activity/:kind', element: <ActivityPage /> },
      { path: '/account', element: <h1>Sign up</h1> },
      { path: '/plants/:id', element: <h1>Plant</h1> },
      { path: '/tools/water', element: <h1>Water</h1> },
    ],
    { initialEntries: [path] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

beforeEach(() => {
  localStorage.clear();
  signOut();
  clearHub();
});

describe('Green Hub', () => {
  it('shows the tabs from the frame, with the daily tip, blog posts and feed on All', () => {
    renderAt('/hub');
    expect(screen.getByRole('heading', { level: 1, name: 'Green Hub' })).toBeInTheDocument();
    expect(screen.getByText(/A demo community with fictional people/)).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'All',
      'Blog',
      'Posts',
      'Q&A',
      'Activities',
    ]);
    expect(screen.getByRole('region', { name: 'Daily Tips' })).toBeInTheDocument();
    const blog = screen.getByRole('region', { name: 'Latest Blog Posts' });
    expect(within(blog).getAllByRole('link')).toHaveLength(blogPosts.length);
    const feed = within(screen.getByRole('list', { name: 'Feed' }));
    expect(feed.getAllByRole('article')).toHaveLength(samplePosts.length);
    expect(screen.getByRole('link', { name: 'Share' })).toHaveAttribute('href', '/hub/share');
  });

  it('keeps the open tab in the address and lists only questions on Q&A', async () => {
    const user = userEvent.setup();
    const { router } = renderAt('/hub');
    await user.click(screen.getByRole('tab', { name: 'Q&A' }));
    expect(router.state.location.search).toBe('?tab=qa');
    const questions = within(screen.getByRole('list', { name: 'Questions and answers' }));
    expect(questions.getAllByRole('article')).toHaveLength(
      samplePosts.filter((post) => post.labels.includes('qa')).length,
    );
  });

  it('asks a signed-out visitor to sign in before liking, then finishes the like', async () => {
    const user = userEvent.setup();
    renderAt('/hub?tab=posts');
    const first = within(screen.getByRole('list', { name: 'Posts' })).getAllByRole('article')[0];
    if (!first) throw new Error('no posts');
    const like = within(first).getByRole('button', { name: 'Like, 2K likes' });
    expect(like).toHaveAttribute('aria-pressed', 'false');

    await user.click(like);
    const dialog = screen.getByRole('dialog', { name: 'Join the community' });
    expect(within(dialog).getByRole('link', { name: 'Log in or sign up' })).toHaveAttribute(
      'href',
      '/account',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Try the demo account' }));
    expect(within(first).getByRole('button', { name: /^Like/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(getHub().liked).toHaveProperty('kalanchoe-blooming');
  });

  it('saves a post and lists it under Activities', async () => {
    const user = userEvent.setup();
    signInDemo();
    renderAt('/hub?tab=posts');
    const posts = within(screen.getByRole('list', { name: 'Posts' })).getAllByRole('article');
    const second = posts[1];
    if (!second) throw new Error('no posts');
    await user.click(within(second).getByRole('button', { name: 'Save' }));
    expect(within(second).getByRole('button', { name: 'Save' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(screen.getByRole('tab', { name: 'Activities' }));
    expect(screen.getByRole('link', { name: /Saved\s*1/ })).toHaveAttribute(
      'href',
      '/hub/activity/saved',
    );
    const latest = within(screen.getByRole('list', { name: 'Latest activities' }));
    expect(latest.getAllByRole('article')).toHaveLength(1);
  });

  it('searches posts and blog posts, and says when nothing matches', async () => {
    const user = userEvent.setup();
    renderAt('/hub');
    const search = screen.getByRole('searchbox', { name: 'Search in Hub' });
    await user.type(search, 'water');
    expect(screen.getByRole('status')).toHaveTextContent(/match “water”/);
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    await user.type(search, 'xyz');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing in the Hub matches “waterxyz”.');
  });
});

describe('Hub post', () => {
  it('shows the post, its described photo and comments, and takes a new comment', async () => {
    const user = userEvent.setup();
    signInDemo();
    renderAt('/hub/posts/yellow-leaves');
    expect(screen.getByText(/Why are these leaves turning yellow/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'A monstera with large split leaves' })).toBeVisible();
    expect(screen.getByRole('list', { name: 'Labels' })).toHaveTextContent('Q&AHelp');
    expect(screen.getByRole('heading', { name: 'Comments (2)' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByRole('textbox', { name: 'Add a comment' })).toHaveFocus();
    expect(screen.getByRole('textbox', { name: 'Add a comment' })).toHaveAccessibleDescription(
      'Write a comment first.',
    );

    await user.type(screen.getByRole('textbox', { name: 'Add a comment' }), 'Try less water!');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByRole('heading', { name: 'Comments (3)' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Comment added.');

    await user.click(screen.getByRole('button', { name: 'Delete your comment' }));
    expect(screen.getByRole('heading', { name: 'Comments (2)' })).toBeInTheDocument();
  });

  it('jumps to the comment box from the comment count', async () => {
    const user = userEvent.setup();
    renderAt('/hub/posts/drainage-hole');
    await user.click(screen.getByRole('link', { name: '1 comment' }));
    expect(screen.getByRole('textbox', { name: 'Add a comment' })).toHaveFocus();
  });

  it('says when a post is gone', () => {
    renderAt('/hub/posts/nope');
    expect(screen.getByRole('heading', { level: 1, name: 'Post not found' })).toBeInTheDocument();
  });

  it('lets you delete your own post, after asking', async () => {
    const user = userEvent.setup();
    signInDemo();
    const post = addPost({ authorName: 'Ivy Moss', text: 'My first post', labels: ['tips'] });
    const { router } = renderAt(`/hub/posts/${post.id}`);
    expect(screen.getByText('Ivy Moss (you)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete post' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete this post?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete post' }));
    expect(getHub().posts).toEqual([]);
    expect(router.state.location.pathname).toBe('/hub');
  });
});

describe('Share', () => {
  it('sends a signed-out visitor to Sign up first', () => {
    renderAt('/hub/share');
    expect(screen.getByRole('heading', { name: 'Sign up' })).toBeInTheDocument();
  });

  it('shares a post with labels and a photo, kept on this device', async () => {
    const user = userEvent.setup();
    signInDemo();
    const { router } = renderAt('/hub/share');
    expect(screen.getByText('Ivy Moss')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Share Post' }));
    const text = screen.getByRole('textbox', { name: 'Write something' });
    expect(text).toHaveFocus();
    expect(text).toHaveAccessibleDescription('0 of 450 characters Write something to share.');

    await user.click(screen.getByRole('button', { name: 'Tips' }));
    await user.type(text, 'Rotate your pots every week.');
    expect(screen.getByText('28/450')).toBeInTheDocument();
    const file = new File(['x'], 'plant.jpg', { type: 'image/jpeg' });
    const picker = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (!picker) throw new Error('no file input');
    await user.upload(picker, file);
    expect(await screen.findByRole('img', { name: 'Added to your post' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Share Post' }));
    const [saved] = getHub().posts;
    expect(saved).toMatchObject({
      authorName: 'Ivy Moss',
      text: 'Rotate your pots every week.',
      labels: ['tips'],
      photo: 'data:image/jpeg;base64,AAAA',
    });
    expect(router.state.location.pathname).toBe(`/hub/posts/${saved?.id}`);
    expect(screen.getByRole('status')).toHaveTextContent('Your post is shared.');
  });
});

describe('Blog post and activity lists', () => {
  it('opens a blog post with its plants and tool', () => {
    renderAt('/hub/blog/when-to-water-plants');
    expect(screen.getByRole('heading', { name: 'When to Water Plants' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the Water calculator' })).toHaveAttribute(
      'href',
      '/tools/water',
    );
    expect(
      within(screen.getByRole('region', { name: 'Plants in this post' })).getAllByRole('link'),
    ).toHaveLength(2);
  });

  it('shows an empty Saved list with a hint', () => {
    renderAt('/hub/activity/saved');
    expect(screen.getByRole('heading', { level: 1, name: 'Saved' })).toBeInTheDocument();
    expect(screen.getByText('Save posts to read them again later.')).toBeInTheDocument();
  });

  it.each([
    '/hub',
    '/hub?tab=activities',
    '/hub/share',
    '/hub/posts/kalanchoe-blooming',
    '/hub/blog/wild-plant-first-aid',
    '/hub/activity/mine',
  ])('%s has no detectable accessibility violations', async (path) => {
    signInDemo();
    const { container } = renderAt(path);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('Hub helpers', () => {
  it('writes counts as in the frame', () => {
    expect([91, 999, 1000, 1500, 2048, 12_345].map(formatCount)).toEqual([
      '91',
      '999',
      '1K',
      '1.5K',
      '2K',
      '12.3K',
    ]);
  });

  it('puts your posts first and orders activity by the latest touch', () => {
    toggleLike('drainage-hole', 100);
    const mine = addPost({ authorName: 'Ivy', text: 'Hi', labels: [] }, 50);
    const hub = getHub();
    const posts = buildPosts(hub);
    expect(posts[0]?.id).toBe(mine.id);
    expect(posts.find((post) => post.id === 'drainage-hole')?.likeCount).toBe(92);
    expect(latestActivity(hub, posts).map((post) => post.id)).toEqual(['drainage-hole', mine.id]);
  });
});
