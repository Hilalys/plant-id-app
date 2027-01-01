import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { getPreferences, setPreference } from '@/lib/preferences';
import { axeViolations } from '@/test/axe';
import { PermissionsPage } from './PermissionsPage';
import { SettingsPage } from './SettingsPage';

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/settings', element: <SettingsPage /> },
      { path: '/settings/permissions', element: <PermissionsPage /> },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

function fakeCaches(names: string[]) {
  const store = new Set(names);
  return {
    keys: vi.fn(async () => [...store]),
    delete: vi.fn(async (name: string) => store.delete(name)),
    store,
  };
}

beforeEach(() => {
  localStorage.clear();
  setPreference('autosavePhotos', false);
});
afterEach(() => vi.unstubAllGlobals());

describe('Settings, device rows', () => {
  it('turns Autosave Photos to Album on, and it is remembered', async () => {
    const user = userEvent.setup();
    renderAt('/settings');
    const toggle = screen.getByRole('switch', { name: 'Autosave Photos to Album' });
    expect(toggle).not.toBeChecked();
    expect(toggle).toHaveAccessibleDescription(/Saves each photo you take/);
    await user.click(toggle);
    expect(getPreferences().autosavePhotos).toBe(true);
  });

  it('shows how much the app keeps, and clears the downloads after asking', async () => {
    const caches = fakeCaches(['plant-id-app-1', 'plant-id-plants-1', 'plant-id-model-2', 'other']);
    vi.stubGlobal('caches', caches);
    vi.stubGlobal('navigator', {
      ...navigator,
      storage: { estimate: vi.fn().mockResolvedValue({ usage: 52_400_000 }) },
    });
    const user = userEvent.setup();
    const { container } = renderAt('/settings');
    const row = await screen.findByRole('button', { name: 'Clear Cache 52 MB' });
    expect(await axeViolations(container)).toEqual([]);

    await user.click(row);
    const sheet = screen.getByRole('dialog', { name: 'Clear cache?' });
    await user.click(within(sheet).getByRole('button', { name: 'Clear cache' }));
    expect(await screen.findByText(/Cache cleared/)).toBeInTheDocument();
    expect([...caches.store]).toEqual(['plant-id-app-1', 'other']);
  });

  it('finds the new rows by search', async () => {
    const user = userEvent.setup();
    renderAt('/settings');
    await user.type(screen.getByRole('searchbox', { name: 'Search in settings' }), 'camera');
    expect(screen.getByRole('link', { name: 'Permissions' })).toHaveAttribute(
      'href',
      '/settings/permissions',
    );
    expect(screen.getByRole('switch', { name: 'Autosave Photos to Album' })).toBeInTheDocument();
  });
});

describe('Permissions', () => {
  it('says what the app uses and the camera’s state', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      permissions: {
        query: vi.fn().mockResolvedValue({
          state: 'denied',
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }),
      },
    });
    const { container } = renderAt('/settings/permissions');
    expect(screen.getByRole('heading', { level: 1, name: 'Permissions' })).toBeInTheDocument();
    expect(await screen.findByText('Blocked')).toBeInTheDocument();
    expect(screen.getByText(/To allow it again/)).toBeInTheDocument();
    expect(screen.getAllByText('Not used')).toHaveLength(2);
    expect(await axeViolations(container)).toEqual([]);
  });
});
