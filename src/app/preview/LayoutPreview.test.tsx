import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axeViolations } from '@/test/axe';
import { LayoutPreview } from './LayoutPreview';

describe('LayoutPreview', () => {
  it('shows a card, a list of rows and a tab bar', () => {
    render(
      <MemoryRouter>
        <LayoutPreview />
      </MemoryRouter>,
    );
    expect(screen.getByRole('list', { name: 'Sample plants' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Oleander|Bird of Paradise/ })).toHaveLength(2);
    expect(screen.getByRole('navigation', { name: 'Sample tab bar' })).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <LayoutPreview />
      </MemoryRouter>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
