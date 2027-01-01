import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { FilterChip } from './FilterChip';

function Controlled() {
  const [selected, setSelected] = useState(false);
  return (
    <FilterChip selected={selected} onSelectedChange={setSelected}>
      Ferns
    </FilterChip>
  );
}

describe('FilterChip', () => {
  it('toggles with pointer and keyboard and announces its state', async () => {
    const user = userEvent.setup();
    render(<Controlled />);

    await user.click(screen.getByRole('button', { name: 'Ferns', pressed: false }));
    expect(screen.getByRole('button', { name: 'Ferns', pressed: true })).toBeInTheDocument();

    await user.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Ferns', pressed: false })).toBeInTheDocument();
  });

  it('shows a check when selected', () => {
    const { container } = render(
      <FilterChip selected onSelectedChange={() => {}}>
        Herbs
      </FilterChip>,
    );
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <div role="group" aria-label="Filter by category">
        <FilterChip selected onSelectedChange={() => {}}>
          Herbs
        </FilterChip>
        <FilterChip selected={false} onSelectedChange={() => {}}>
          Ferns
        </FilterChip>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
