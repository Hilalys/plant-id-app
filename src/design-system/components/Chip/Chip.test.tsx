import { render, screen } from '@testing-library/react';
import { axeViolations } from '@/test/axe';
import { Chip } from './Chip';

describe('Chip', () => {
  it('shows its text and keeps the icon out of the spoken text', () => {
    const { container } = render(<Chip icon="water">Low water</Chip>);
    expect(screen.getByText('Low water')).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('is not interactive', () => {
    render(<Chip>Easy to care</Chip>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('adds a warning icon to warning chips, so red is not the only signal', () => {
    const { container } = render(<Chip tone="warning">Toxic to pets</Chip>);
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.firstElementChild?.className).toMatch(/warning/);
  });

  it('has no detectable accessibility violations in a list', async () => {
    const { container } = render(
      <ul aria-label="About this plant">
        <li>
          <Chip icon="leaf">Easy to care</Chip>
        </li>
        <li>
          <Chip tone="warning">Toxic to pets</Chip>
        </li>
      </ul>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
