import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { conditionId, leafConditions } from '@/data/leafConditions';
import { axeViolations } from '@/test/axe';
import { ConditionPage } from './ConditionPage';
import { conditionOverview } from './conditionText';
import { DiagnoseLibraryPage } from './DiagnoseLibraryPage';

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/diagnoses', element: <DiagnoseLibraryPage /> },
      { path: '/diagnoses/:id', element: <ConditionPage /> },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

describe('Diagnose library', () => {
  it('lists all 26 leaf problems and finds them by crop or sign', async () => {
    const user = userEvent.setup();
    renderAt('/diagnoses');
    expect(screen.getByRole('heading', { level: 1, name: 'Diagnose' })).toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Leaf problems' })).getAllByRole('link'),
    ).toHaveLength(leafConditions.length);
    await user.type(
      screen.getByRole('searchbox', { name: 'Search leaf problems' }),
      'tomato blight',
    );
    expect(screen.getByRole('status')).toHaveTextContent('2 leaf problems match “tomato blight”');
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('No leaf problems match');
  });

  it('opens a problem with Overview, Symptoms and Treatments', async () => {
    const user = userEvent.setup();
    renderAt('/diagnoses/tomato-early-blight');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Early blight on tomato' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Overview',
      'Symptoms',
      'Treatments',
    ]);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Caused by a fungus');
    await user.click(screen.getByRole('tab', { name: 'Treatments' }));
    expect(within(screen.getByRole('tabpanel')).getAllByRole('listitem').length).toBeGreaterThan(1);
    expect(screen.getByRole('link', { name: 'Check a leaf' })).toHaveAttribute(
      'href',
      '/scan?mode=diagnose',
    );
  });

  it('has a page for every problem, with no doses in its text', () => {
    for (const condition of leafConditions) {
      const text = conditionOverview(condition).join(' ');
      expect(text).not.toMatch(/\d+\s?(ml|g|mg|%)\b/i);
      expect(conditionId(condition)).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('says when a problem is unknown', () => {
    renderAt('/diagnoses/nope');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Problem not found' }),
    ).toBeInTheDocument();
  });

  it.each(['/diagnoses', '/diagnoses/apple-apple-scab'])(
    '%s has no detectable accessibility violations',
    async (path) => {
      const { container } = renderAt(path);
      expect(await axeViolations(container)).toEqual([]);
    },
  );
});
