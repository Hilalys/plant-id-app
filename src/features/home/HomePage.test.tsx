import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { tipForDate } from '@/data/dailyTips';
import { signInDemo, signOut } from '@/lib/account';
import { setPreference } from '@/lib/preferences';
import { markRemindersSeen } from '@/features/reminders/remindersSeen';
import { axeViolations } from '@/test/axe';
import { HomePage } from './HomePage';

// Due reminders come from the device database; a stand-in shows where they go.
vi.mock('@/features/reminders/DueReminders', () => ({
  DueReminders: () => <p>Reminders due today</p>,
}));

const morning = new Date(2026, 11, 13, 8, 0);

function renderHome(now = morning) {
  return render(
    <MemoryRouter>
      <HomePage now={now} />
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  beforeEach(() => signOut());

  it('greets by the time of day, and names the page for screen readers', () => {
    renderHome();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Home: Good Morning' }),
    ).toBeInTheDocument();
  });

  it('links to search, the care tools and categories', () => {
    renderHome();
    expect(screen.getByRole('link', { name: 'Search for plants and more' })).toHaveAttribute(
      'href',
      '/search',
    );
    const tools = within(screen.getByRole('region', { name: 'Care tools' }));
    expect(tools.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/reminders/new',
      '/tools/light',
      '/tools/water',
    ]);
    expect(screen.getByRole('link', { name: 'Plant & Mushroom Categories' })).toHaveAttribute(
      'href',
      '/categories',
    );
  });

  it("shows today's tip", () => {
    renderHome();
    const tip = screen.getByRole('region', { name: 'Daily Tips' });
    expect(tip).toHaveTextContent(tipForDate(morning));
  });

  it("shows Hilal's images on the tip and categories cards, as decoration", () => {
    const { container } = renderHome();
    const sources = [...container.querySelectorAll('img')].map((img) => {
      expect(img).toHaveAttribute('alt', '');
      return img.getAttribute('src');
    });
    expect(sources).toEqual([
      expect.stringMatching(/images\/home\/daily-tips\.webp$/),
      expect.stringMatching(/images\/home\/categories-card\.webp$/),
    ]);
  });

  it('shows the weather line from the design, named as a sample for screen readers', () => {
    renderHome();
    expect(screen.getByText(/17°C, Istanbul/)).toHaveTextContent('Sample weather: 17°C, Istanbul');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('marks the bell for a new account until Reminders is opened', () => {
    renderHome();
    expect(screen.getByRole('link', { name: 'Reminders' })).toBeInTheDocument();
    act(() => {
      signInDemo();
    });
    expect(screen.getByRole('link', { name: 'Reminders, new' })).toBeInTheDocument();
    act(() => markRemindersSeen());
    expect(screen.getByRole('link', { name: 'Reminders' })).toBeInTheDocument();
  });

  it('links to the Hub from the Join the Community card', () => {
    renderHome();
    expect(screen.getByRole('link', { name: /Join the Community/ })).toHaveAttribute(
      'href',
      '/hub',
    );
  });

  it('links to reminders and to the profile, named after the signed-in person', () => {
    renderHome();
    expect(screen.getByRole('link', { name: 'Reminders' })).toHaveAttribute('href', '/reminders');
    expect(screen.getByRole('link', { name: 'Profile and settings' })).toHaveAttribute(
      'href',
      '/settings',
    );
    act(() => {
      signInDemo();
    });
    const profile = screen.getByRole('link', { name: 'Profile and settings, Ivy Moss' });
    expect(profile.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringMatching(/avatars\/demo-user\.webp$/),
    );
  });

  it('shows due reminders, unless notifications are off in Settings', () => {
    const { unmount } = renderHome();
    expect(screen.getByText('Reminders due today')).toBeInTheDocument();
    unmount();
    setPreference('notifications', false);
    renderHome();
    expect(screen.queryByText('Reminders due today')).not.toBeInTheDocument();
    setPreference('notifications', true);
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderHome();
    expect(await axeViolations(container)).toEqual([]);
  });
});
