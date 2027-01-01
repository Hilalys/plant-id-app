import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { markOnboardingSeen } from '@/lib/onboarding';
import { axeViolations } from '@/test/axe';
import { routes } from './routes';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return { router, ...render(<RouterProvider router={router} />) };
}

const GREETING = /^Home: Good (Morning|Afternoon|Evening)$/;

const tabScreens = [
  ['/', GREETING, 'Home'],
  ['/hub', 'Green Hub', 'Hub'],
  ['/garden', 'Garden', 'Garden'],
  ['/ai', 'AI Bot', 'AI Bot'],
] as const;

describe('App routes and shell', () => {
  beforeEach(() => {
    localStorage.clear();
    markOnboardingSeen();
  });

  it('sends a first-time visitor to onboarding, then to Home', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderAt('/');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Identify Plants/ }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Skip' }));
    expect(await screen.findByRole('heading', { level: 1, name: GREETING })).toBeInTheDocument();
  });

  it.each(tabScreens)('%s shows its heading, title and current tab', async (path, heading, tab) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    expect(document.title).toBe(`${tab} · Plant ID`);
    expect(screen.getByRole('link', { name: tab })).toHaveAttribute('aria-current', 'page');
  });

  it('puts the page before the tab bar, so keyboard users reach the content first', async () => {
    renderAt('/');
    const main = await screen.findByRole('main');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(main.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('moves focus to the new page heading after navigating with the tab bar', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(await screen.findByRole('link', { name: 'Garden' }));

    const heading = screen.getByRole('heading', { level: 1, name: 'Garden' });
    expect(heading).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Garden' })).toHaveAttribute('aria-current', 'page');
    expect(document.title).toBe('Garden · Plant ID');
  });

  it('does not steal focus on the first load', () => {
    renderAt('/garden');
    expect(screen.getByRole('heading', { level: 1, name: 'Garden' })).not.toHaveFocus();
  });

  it('shows a 404 page with the tab bar for unknown addresses', async () => {
    const user = userEvent.setup();
    renderAt('/nowhere');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Go to Home' }));
    expect(await screen.findByRole('heading', { level: 1, name: GREETING })).toHaveFocus();
  });

  it.each([
    ['/categories/nope', 'Category not found', 'See all categories'],
    ['/plants/nope', 'Plant not found', 'Go to Home'],
    ['/garden/scans/nope', 'Plant not found', 'Go to Garden'],
    ['/mushrooms/nope', 'Mushroom not found', 'See all mushrooms'],
    ['/diagnoses/nope', 'Problem not found', 'See all leaf problems'],
    ['/hub/posts/nope', 'Post not found', 'Go to the Hub'],
    ['/hub/blog/nope', 'Blog post not found', 'See all blog posts'],
    ['/hub/activity/nope', 'Page not found', 'Go to Activities'],
  ])('%s explains what happened and offers a way on', async (path, heading, wayOut) => {
    const { container } = renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByText(/mistyped|isn’t|don’t have/)).toBeVisible();
    expect(screen.getByRole('link', { name: wayOut })).toBeVisible();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('opens the camera full-screen from the Scan button, and Back returns', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(await screen.findByRole('link', { name: 'Scan' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Identify a plant' })).toHaveFocus();
    expect(document.title).toBe('Scan · Plant ID');
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByRole('heading', { level: 1, name: GREETING })).toHaveFocus();
  });

  it('shows the components gallery outside the tab bar shell', async () => {
    const user = userEvent.setup();
    renderAt('/components');
    expect(screen.getByRole('heading', { level: 1, name: 'Components' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Back to Home' }));
    expect(await screen.findByRole('heading', { level: 1, name: GREETING })).toBeInTheDocument();
  });

  it.each([
    '/',
    '/hub',
    '/scan',
    '/garden',
    '/ai',
    '/search',
    '/categories',
    '/categories/ferns',
    '/tools/water',
    '/tools/light',
    '/reminders',
    '/reminders/new',
    '/history',
    '/account',
    '/account/log-in',
    '/settings',
    '/hub/share',
    '/hub/posts/kalanchoe-blooming',
    '/hub/blog/when-to-water-plants',
    '/hub/activity/saved',
    '/nowhere',
    '/components',
  ])('%s has no detectable accessibility violations', async (path) => {
    const { container } = renderAt(path);
    await screen.findAllByRole('heading', { level: 1 });
    expect(await axeViolations(container)).toEqual([]);
  });
});
