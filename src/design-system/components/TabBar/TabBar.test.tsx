import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { axeViolations } from '@/test/axe';
import { TabBar } from './TabBar';
import type { TabBarProps } from './TabBar';

const items: TabBarProps['items'] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/hub', label: 'Hub', icon: 'hub' },
  { to: '/garden', label: 'Garden', icon: 'garden' },
  { to: '/ai', label: 'AI Bot', icon: 'ai' },
];

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={<TabBar items={items} scan={{ to: '/scan', label: 'Scan' }} />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('TabBar', () => {
  it('is a named navigation landmark with five links, Scan in the middle', () => {
    renderAt('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav).toBeInTheDocument();
    const links = screen.getAllByRole('link').map((link) => link.textContent);
    expect(links).toEqual(['Home', 'Hub', 'Scan', 'Garden', 'AI Bot']);
  });

  it('marks the current page', () => {
    renderAt('/garden');
    expect(screen.getByRole('link', { name: 'Garden' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('moves the current marker when a tab is chosen', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('link', { name: 'Scan' }));
    expect(screen.getByRole('link', { name: 'Scan' })).toHaveAttribute('aria-current', 'page');
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderAt('/garden');
    expect(await axeViolations(container)).toEqual([]);
  });
});
