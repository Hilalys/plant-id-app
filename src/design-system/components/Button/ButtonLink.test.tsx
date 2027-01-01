import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { axeViolations } from '@/test/axe';
import { ButtonLink } from './ButtonLink';

describe('ButtonLink', () => {
  it('is a link that looks like a button and goes to its page', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter>
        <Routes>
          <Route
            path="/"
            element={
              <ButtonLink to="/plants/monstera-deliciosa" variant="secondary" fullWidth>
                See Details
              </ButtonLink>
            }
          />
          <Route path="/plants/:id" element={<p>Plant page</p>} />
        </Routes>
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'See Details' });
    expect(link).toHaveAttribute('href', '/plants/monstera-deliciosa');
    expect(link.className).toMatch(/secondary/);
    expect(link.className).toMatch(/fullWidth/);
    expect(await axeViolations(container)).toEqual([]);

    await user.click(link);
    expect(screen.getByText('Plant page')).toBeInTheDocument();
  });
});
