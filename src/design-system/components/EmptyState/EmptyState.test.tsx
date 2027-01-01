import { render, screen } from '@testing-library/react';
import { axeViolations } from '@/test/axe';
import { EmptyState } from './EmptyState';
import { SearchStatus } from './SearchStatus';

describe('EmptyState', () => {
  it('shows a decorative picture, a heading and what to do', async () => {
    const { container } = render(
      <EmptyState title="Your Garden is empty">
        <p>Scan a plant.</p>
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Your Garden is empty' })).toBeVisible();
    expect(screen.getByRole('presentation')).toHaveAttribute(
      'src',
      expect.stringMatching(/search\/no-results\.webp$/),
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('can show a leaf or a mushroom instead of the potted plant', () => {
    render(<EmptyState picture="mushroom" />);
    expect(screen.getByRole('presentation')).toHaveAttribute(
      'src',
      expect.stringMatching(/categories\/mushrooms\.webp$/),
    );
  });
});

describe('SearchStatus', () => {
  it('adds the picture only when nothing matches, in the same live region', () => {
    const { rerender } = render(<SearchStatus none={false}>2 scans match</SearchStatus>);
    const status = screen.getByRole('status');
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
    rerender(<SearchStatus none>No scans match</SearchStatus>);
    expect(screen.getByRole('presentation')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('No scans match');
  });
});
