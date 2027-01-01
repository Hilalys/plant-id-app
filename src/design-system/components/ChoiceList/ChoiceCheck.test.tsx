import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { ChoiceCheck } from './ChoiceCheck';

describe('ChoiceCheck', () => {
  it('is a checkbox named by its card', async () => {
    const onCheckedChange = vi.fn();
    const { container } = render(
      <ChoiceCheck label="I don’t know" checked={false} onCheckedChange={onCheckedChange} />,
    );
    const box = screen.getByRole('checkbox', { name: 'I don’t know' });
    expect(box).not.toBeChecked();
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
