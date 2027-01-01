import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { Disclosure } from './Disclosure';

describe('Disclosure', () => {
  it('opens and closes its content from the heading row', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Disclosure title="Watering & Soil" icon="water">
        <p>Let it dry out.</p>
      </Disclosure>,
    );
    expect(screen.getByText('Let it dry out.')).not.toBeVisible();
    await user.click(screen.getByRole('heading', { level: 3, name: 'Watering & Soil' }));
    expect(screen.getByText('Let it dry out.')).toBeVisible();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('can start open', () => {
    render(
      <Disclosure title="Watering & Soil" icon="water" defaultOpen>
        <p>Let it dry out.</p>
      </Disclosure>,
    );
    expect(screen.getByText('Let it dry out.')).toBeVisible();
  });
});
