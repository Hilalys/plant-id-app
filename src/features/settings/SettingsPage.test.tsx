import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { getAccount, signIn, signInDemo, signOut } from '@/lib/account';
import { addPost, clearHub, getHub, toggleLike } from '@/lib/hub';
import { getPreferences, setPreference } from '@/lib/preferences';
import { axeViolations } from '@/test/axe';
import { FaqPage } from './FaqPage';
import { LanguagePage } from './LanguagePage';
import { PersonalInfoPage } from './PersonalInfoPage';
import { PrivacyPage } from './PrivacyPage';
import { SettingsPage } from './SettingsPage';
import { TellFriendsPage } from './TellFriendsPage';
import { TermsPage } from './TermsPage';

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Home</h1> },
      { path: '/account', element: <h1>Sign up</h1> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '/settings/personal', element: <PersonalInfoPage /> },
      { path: '/settings/language', element: <LanguagePage /> },
      { path: '/settings/tell-friends', element: <TellFriendsPage /> },
      { path: '/settings/faq', element: <FaqPage /> },
      { path: '/settings/terms', element: <TermsPage /> },
      { path: '/settings/privacy', element: <PrivacyPage /> },
    ],
    { initialEntries: [path] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

beforeEach(() => {
  localStorage.clear();
  signOut();
  clearHub();
  setPreference('notifications', true);
});

describe('Settings', () => {
  it('changes and removes the profile picture from the profile card', async () => {
    const user = userEvent.setup();
    signInDemo();
    const { container } = renderAt('/settings');
    await user.click(screen.getByRole('button', { name: 'Edit picture' }));
    const sheet = within(screen.getByRole('dialog', { name: 'Profile picture' }));
    expect(sheet.getByRole('button', { name: 'Portrait' })).toHaveAttribute('aria-pressed', 'true');
    expect(await axeViolations(container)).toEqual([]);

    await user.click(sheet.getByRole('button', { name: 'Ferns' }));
    expect(getAccount()?.photo).toBe('categories/ferns');
    expect(sheet.getByRole('status')).toHaveTextContent('Ferns is now your profile picture.');

    await user.click(sheet.getByRole('button', { name: 'Remove picture' }));
    expect(getAccount()?.photo).toBe('');
    expect(sheet.getByText('IM')).toBeInTheDocument();
    expect(sheet.queryByRole('button', { name: 'Remove picture' })).not.toBeInTheDocument();
    await user.click(sheet.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the account groups from the frame when signed in, and never Premium', () => {
    signInDemo();
    renderAt('/settings');
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByText('Ivy Moss')).toBeInTheDocument();
    expect(screen.getByText('Demo account')).toBeInTheDocument();
    const account = screen.getByRole('region', { name: 'Account' });
    expect(within(account).getByRole('link', { name: /Personal Information/ })).toHaveAttribute(
      'href',
      '/settings/personal',
    );
    expect(within(account).getByText('USR12345')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Select Language\s*English/ })).toBeInTheDocument();
    for (const name of ['Tell Friends', 'FAQ', 'Terms of Service', 'Privacy Policy']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
    expect(screen.queryByText(/premium|restore purchase/i)).not.toBeInTheDocument();
  });

  it('copies the user ID', async () => {
    const user = userEvent.setup();
    signInDemo();
    renderAt('/settings');
    await user.click(screen.getByRole('button', { name: 'Copy User ID' }));
    expect(await navigator.clipboard.readText()).toBe('USR12345');
    expect(screen.getByRole('status')).toHaveTextContent('User ID copied.');
  });

  it('offers the demo account when signed out', async () => {
    const user = userEvent.setup();
    renderAt('/settings');
    expect(screen.getByRole('heading', { name: 'You’re not signed in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign up or log in' })).toHaveAttribute(
      'href',
      '/account',
    );
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try the demo account' }));
    expect(getAccount()?.name).toBe('Ivy Moss');
    expect(screen.getByRole('status')).toHaveTextContent('Signed in as the demo user');
  });

  it('finds settings by name, and says when nothing matches', async () => {
    const user = userEvent.setup();
    signInDemo();
    renderAt('/settings');
    const search = screen.getByRole('searchbox', { name: 'Search in settings' });
    await user.type(search, 'priv');
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'FAQ' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Account' })).not.toBeInTheDocument();

    await user.type(search, 'xyz');
    expect(screen.getByText('No settings match “privxyz”.')).toBeInTheDocument();
  });

  it('turns notifications off and on', async () => {
    const user = userEvent.setup();
    renderAt('/settings');
    const toggle = screen.getByRole('switch', { name: 'Notifications' });
    expect(toggle).toHaveAccessibleDescription('Shows reminders that are due on Home.');
    await user.click(toggle);
    expect(getPreferences().notifications).toBe(false);
  });

  it('logs out after asking, keeping the Hub activity', async () => {
    const user = userEvent.setup();
    signInDemo();
    toggleLike('post-1');
    renderAt('/settings');
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    const dialog = screen.getByRole('dialog', { name: 'Log out?' });
    await user.click(within(dialog).getByRole('button', { name: 'Log out' }));
    expect(getAccount()).toBeNull();
    expect(getHub().liked).toHaveProperty('post-1');
    expect(screen.getByRole('status')).toHaveTextContent('You’re logged out.');
  });

  it('deletes the account and its Hub activity, after asking', async () => {
    const user = userEvent.setup();
    signInDemo();
    addPost({ authorName: 'Ivy Moss', text: 'Hello', labels: [] });
    renderAt('/settings');
    await user.click(screen.getByRole('button', { name: 'Delete Account' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete account?' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(getAccount()).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Delete Account' }));
    await user.click(within(dialog).getByRole('button', { name: 'Delete account' }));
    expect(getAccount()).toBeNull();
    expect(getHub().posts).toEqual([]);
  });
});

describe('Personal Information', () => {
  it('changes the name and email on this device', async () => {
    const user = userEvent.setup();
    signIn({ email: 'rosa@example.com', name: 'Rosa Thornbury' });
    renderAt('/settings/personal');
    const name = screen.getByRole('textbox', { name: 'Name Surname' });
    await user.clear(name);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription('Enter your name.');

    await user.type(name, 'Rosa T.');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(getAccount()?.name).toBe('Rosa T.');
    expect(screen.getByRole('status')).toHaveTextContent('Saved on this device.');
  });

  it('sends people who are signed out to Sign up', () => {
    renderAt('/settings/personal');
    expect(screen.getByRole('heading', { name: 'Sign up' })).toBeInTheDocument();
  });
});

describe('Settings pages', () => {
  it('lists English as the only language for now', () => {
    renderAt('/settings/language');
    expect(screen.getByRole('radio', { name: 'English' })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Deutsch/ })).toBeDisabled();
  });

  it('copies the app link where the phone has no share sheet', async () => {
    const user = userEvent.setup();
    renderAt('/settings/tell-friends');
    await user.click(screen.getByRole('button', { name: 'Copy link' }));
    expect(await navigator.clipboard.readText()).toMatch(/^http/);
    expect(screen.getByRole('status')).toHaveTextContent('Link copied.');
  });

  it('never says a plant or mushroom is safe to eat', () => {
    for (const path of ['/settings/faq', '/settings/terms', '/settings/privacy']) {
      const { unmount, container } = renderAt(path);
      expect(container.textContent).not.toMatch(/safe to eat|edible/i);
      unmount();
    }
  });

  it.each([
    '/settings',
    '/settings/personal',
    '/settings/language',
    '/settings/tell-friends',
    '/settings/faq',
    '/settings/terms',
    '/settings/privacy',
  ])('%s has no detectable accessibility violations', async (path) => {
    signInDemo();
    const { container } = renderAt(path);
    expect(await axeViolations(container)).toEqual([]);
  });
});
