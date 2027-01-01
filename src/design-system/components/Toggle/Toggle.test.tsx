import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { Toggle } from './Toggle';

function Controlled() {
  const [checked, setChecked] = useState(false);
  return <Toggle label="Download all to library" checked={checked} onCheckedChange={setChecked} />;
}

describe('Toggle', () => {
  it('is a switch named by its visible label', () => {
    render(<Controlled />);
    expect(screen.getByRole('switch', { name: 'Download all to library' })).not.toBeChecked();
  });

  it('turns on and off by clicking the switch, its label, or pressing Space', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    const toggle = screen.getByRole('switch');

    await user.click(toggle);
    expect(toggle).toBeChecked();

    await user.click(screen.getByText('Download all to library'));
    expect(toggle).not.toBeChecked();

    await user.keyboard(' ');
    expect(toggle).toBeChecked();
  });

  it('can be disabled', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Toggle label="Reminders" checked={false} onCheckedChange={onCheckedChange} disabled />);
    await user.click(screen.getByRole('switch', { name: 'Reminders' }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(<Controlled />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
