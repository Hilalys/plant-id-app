import { fireEvent, render, screen } from '@testing-library/react';
import { axeViolations } from '@/test/axe';
import { Slider } from './Slider';

describe('Slider', () => {
  it('is a named slider that says its value in words and reports changes', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Slider
        label="Humidity"
        value={30}
        min={0}
        max={100}
        onValueChange={onValueChange}
        display="30%"
        valueText="30 percent"
      />,
    );
    const slider = screen.getByRole('slider', { name: 'Humidity' });
    expect(slider).toHaveValue('30');
    expect(slider).toHaveAttribute('aria-valuetext', '30 percent');
    expect(screen.getByText('30%')).toBeVisible();
    expect(await axeViolations(container)).toEqual([]);

    fireEvent.change(slider, { target: { value: '45' } });
    expect(onValueChange).toHaveBeenCalledWith(45);
  });
});
