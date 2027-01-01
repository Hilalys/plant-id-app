import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { addRecentSearch, getRecentSearches } from '@/lib/recentSearches';
import { axeViolations } from '@/test/axe';
import { SearchPage } from './SearchPage';

function renderSearch(entry = '/search') {
  return render(
    <MemoryRouter initialEntries={['/', entry]} initialIndex={1}>
      <Routes>
        <Route path="/" element={<h1>Home</h1>} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/plants/:id" element={<h1>Plant page</h1>} />
        <Route path="/categories" element={<h1>Categories</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => localStorage.clear());

describe('SearchPage', () => {
  it('shows results as you type, with a count for screen readers', async () => {
    const user = userEvent.setup();
    const { container } = renderSearch();
    await user.type(screen.getByRole('searchbox', { name: 'Search plants' }), 'palm');

    const list = screen.getByRole('list', { name: 'Results for palm' });
    expect(within(list).getAllByRole('link').length).toBeGreaterThan(1);
    expect(screen.getByRole('status')).toHaveTextContent(/^\d+ plants found$/);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('opens a plant and remembers the search', async () => {
    const user = userEvent.setup();
    renderSearch('/search?q=pothos');
    expect(screen.getByRole('searchbox')).toHaveValue('pothos');
    await user.click(screen.getByRole('link', { name: /Golden pothos/ }));
    expect(screen.getByRole('heading', { name: 'Plant page' })).toBeInTheDocument();
    expect(getRecentSearches()).toEqual(['pothos']);
  });

  it('lists recent searches, fills them in, and clears them', async () => {
    const user = userEvent.setup();
    addRecentSearch('fern');
    addRecentSearch('ivy');
    const { container } = renderSearch();

    const recent = screen.getByRole('region', { name: 'Recent searches' });
    expect(within(recent).getAllByRole('button', { name: /fern|ivy/ })).toHaveLength(2);
    expect(await axeViolations(container)).toEqual([]);

    await user.click(within(recent).getByRole('button', { name: 'fern' }));
    expect(screen.getByRole('searchbox')).toHaveValue('fern');
    expect(screen.getByRole('list', { name: 'Results for fern' })).toBeInTheDocument();

    await user.clear(screen.getByRole('searchbox'));
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.queryByRole('region', { name: 'Recent searches' })).not.toBeInTheDocument();
    expect(getRecentSearches()).toEqual([]);
  });

  it('remembers a search on Enter', async () => {
    const user = userEvent.setup();
    renderSearch();
    await user.type(screen.getByRole('searchbox'), 'snake{Enter}');
    expect(getRecentSearches()).toEqual(['snake']);
  });

  it('says when nothing came up and offers categories and a scan, as in Search_error', async () => {
    const { container } = renderSearch('/search?q=xyz');
    expect(
      screen.getByRole('heading', { level: 2, name: 'Hmm… nothing came up!' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/couldn’t find any matches for “xyz”/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('0 plants found');
    expect(screen.getByRole('link', { name: 'Scan a plant' })).toHaveAttribute('href', '/scan');
    expect(screen.getByRole('link', { name: 'Explore Categories' })).toHaveAttribute(
      'href',
      '/categories',
    );
    expect(container.querySelector('img[src$="images/search/no-results.webp"]')).toHaveAttribute(
      'alt',
      '',
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('shows Trends before a search, and marks the searched text in results', async () => {
    const { container } = renderSearch('/search');
    const trends = within(screen.getByRole('region', { name: 'Trends' }));
    expect(trends.getByRole('link', { name: 'Monstera' })).toHaveAttribute(
      'href',
      '/plants/monstera-deliciosa',
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('marks the searched text in each result name', () => {
    const { container } = renderSearch('/search?q=fern');
    const marks = [...container.querySelectorAll('mark')].map((m) => m.textContent?.toLowerCase());
    expect(marks.length).toBeGreaterThan(5);
    expect(new Set(marks)).toEqual(new Set(['fern']));
  });
});
