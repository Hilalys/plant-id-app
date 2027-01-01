import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { InputsPreview } from './InputsPreview';

describe('InputsPreview', () => {
  it('wires each control to its state', async () => {
    const user = userEvent.setup();
    render(<InputsPreview />);

    await user.type(screen.getByRole('searchbox', { name: 'Search plants' }), 'fern');
    expect(screen.getByRole('searchbox')).toHaveValue('fern');

    await user.click(screen.getByRole('button', { name: 'Herbs', pressed: true }));
    expect(screen.getByRole('button', { name: 'Herbs', pressed: false })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Care' }));
    expect(screen.getByRole('tab', { name: 'Care', selected: true })).toBeInTheDocument();

    await user.click(screen.getByRole('switch', { name: 'Download all to library' }));
    expect(screen.getByRole('switch')).toBeChecked();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(<InputsPreview />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
