import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axeViolations } from '@/test/axe';
import { GardenPage } from './GardenPage';

vi.mock('@/lib/storage', () => ({
  listGarden: () => Promise.reject(new Error('blocked')),
  onGardenChange: () => () => undefined,
}));

describe('GardenPage without storage', () => {
  it('explains why the Garden can’t open, instead of showing an empty Garden', async () => {
    const { container } = render(
      <MemoryRouter>
        <GardenPage />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/isn't letting the app save on this device/)).toBeVisible();
    expect(screen.queryByText('Your Garden is empty')).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});
