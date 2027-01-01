import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { axeViolations } from '@/test/axe';
import { ChoiceList } from './ChoiceList';

type Size = 'small' | 'large';

function Example({ error }: { error?: string }) {
  const [value, setValue] = useState<Size>();
  return (
    <ChoiceList
      legend="How big is the pot?"
      choices={[
        { value: 'small', label: 'Small', description: 'Under 12 cm across' },
        { value: 'large', label: 'Large', imageSrc: '/pot.jpg' },
      ]}
      value={value}
      onChange={setValue}
      error={error}
    />
  );
}

describe('ChoiceList', () => {
  it('is a named group of radio buttons', async () => {
    const { container } = render(<Example />);
    expect(screen.getByRole('group', { name: 'How big is the pot?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Small Under 12 cm across' })).not.toBeChecked();
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('selects by click and by arrow keys', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByText('Small'));
    expect(screen.getByRole('radio', { name: /Small/ })).toBeChecked();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Large' })).toBeChecked();
  });

  it('ties an error message to the group', async () => {
    const { container } = render(<Example error="Choose one to continue." />);
    const group = screen.getByRole('group');
    expect(group).toHaveAccessibleDescription('Choose one to continue.');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(await axeViolations(container)).toEqual([]);
  });
});
