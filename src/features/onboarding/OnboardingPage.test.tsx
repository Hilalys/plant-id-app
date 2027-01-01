import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { hasSeenOnboarding } from '@/lib/onboarding';
import { axeViolations } from '@/test/axe';
import { OnboardingPage } from './OnboardingPage';

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/welcome/:step', element: <OnboardingPage /> },
      { path: '/account', element: <h1>Sign up</h1> },
      { path: '/', element: <h1>Home</h1> },
    ],
    { initialEntries: [path] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

describe('OnboardingPage', () => {
  beforeEach(() => localStorage.clear());

  it('walks through four cards and ends on Sign up, as in the frames', async () => {
    const user = userEvent.setup();
    renderAt('/welcome/1');

    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Identify Plants and Mushrooms from a Photo' }),
    );
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Step 3 of 4')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Turn Curiosity into Knowledge' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Step 4 of 4')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'You’re Not Alone in This Jungle' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Sign up' })).toBeInTheDocument();
    expect(hasSeenOnboarding()).toBe(true);
  });

  it('has Back on cards 2 to 4 only', async () => {
    const user = userEvent.setup();
    renderAt('/welcome/1');
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step 3 of 4')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
  });

  it('can be skipped from any card', async () => {
    const user = userEvent.setup();
    renderAt('/welcome/2');
    await user.click(screen.getByRole('button', { name: 'Skip' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Home' })).toBeInTheDocument();
    expect(hasSeenOnboarding()).toBe(true);
  });

  it('never promises diagnosis or certainty', () => {
    for (const step of ['1', '2', '3', '4']) {
      const { unmount } = renderAt(`/welcome/${step}`);
      expect(document.body.textContent).not.toMatch(/instant|exactly|any plant|detect problems/i);
      unmount();
    }
  });

  it("shows Hilal's photo on each card, hidden from screen readers", () => {
    for (const step of ['1', '2', '3', '4']) {
      const { container, unmount } = renderAt(`/welcome/${step}`);
      const photo = container.querySelector('img');
      expect(photo).toHaveAttribute('alt', '');
      expect(photo?.getAttribute('src')).toMatch(
        new RegExp(`images/onboarding/onboarding-${step}\\.webp$`),
      );
      unmount();
    }
  });

  it('sends unknown steps to the first card', () => {
    renderAt('/welcome/9');
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderAt('/welcome/1');
    expect(await axeViolations(container)).toEqual([]);
  });
});
