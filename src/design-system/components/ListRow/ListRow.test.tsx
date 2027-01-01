import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { axeViolations } from '@/test/axe';
import { ListRow } from './ListRow';

function renderRows() {
  return render(
    <MemoryRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ul>
              <li>
                <ListRow to="/plants/oleander" title="Oleander" subtitle="Nerium oleander" />
              </li>
              <li>
                <ListRow to="/plants/fern" title="Boston fern" imageSrc="/fern.jpg" />
              </li>
            </ul>
          }
        />
        <Route path="/plants/:id" element={<h1>Plant page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ListRow', () => {
  it('is one link named by its text', () => {
    renderRows();
    expect(screen.getByRole('link', { name: 'Oleander Nerium oleander' })).toHaveAttribute(
      'href',
      '/plants/oleander',
    );
  });

  it('treats the photo as decorative', () => {
    const { container } = renderRows();
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('navigates when activated from the keyboard', async () => {
    const user = userEvent.setup();
    renderRows();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: 'Plant page' })).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderRows();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('is plain text without a chevron when there is nothing to open', () => {
    const { container } = render(<ListRow title="Not sure" subtitle="17 Dec 2026" />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Not sure')).toBeVisible();
    expect(container.querySelectorAll('svg')).toHaveLength(1);
  });
});
