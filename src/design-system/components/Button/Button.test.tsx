import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { Button } from './Button';

describe('Button', () => {
  it('is a real button named by its label, and does not submit forms by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('runs its action on click and from the keyboard', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Add to Garden</Button>);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Add to Garden' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(screen.getByRole('button', { name: 'Add to Garden' }));

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('applies the variant, size and full-width classes', () => {
    render(
      <Button variant="secondary" size="small" fullWidth>
        Retake Photo
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Retake Photo' });
    expect(button.className).toMatch(/secondary/);
    expect(button.className).toMatch(/small/);
    expect(button.className).toMatch(/fullWidth/);
  });

  it('can be disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('while loading: says so, keeps focus and ignores presses', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>See Details</Button>);
    const button = screen.getByRole('button', { name: 'See Details' });
    button.focus();

    rerender(
      <Button onClick={onClick} loading>
        See Details
      </Button>,
    );

    expect(button).toHaveAccessibleName('See Details, loading');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveFocus();

    await user.keyboard('{Enter}');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps a leading icon out of the accessible name', () => {
    render(<Button icon="camera">Take a photo</Button>);
    expect(screen.getByRole('button', { name: 'Take a photo' })).toBeInTheDocument();
  });

  it('can submit a form when asked', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
        <Button type="submit">Save</Button>
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('has no detectable accessibility violations in any state', async () => {
    const { container } = render(
      <>
        <Button>Save</Button>
        <Button variant="secondary">Retake Photo</Button>
        <Button variant="text">Not my plant</Button>
        <Button size="small">Go to Search</Button>
        <Button disabled>Disabled</Button>
        <Button loading>Saving</Button>
        <Button icon="add">Add to Garden</Button>
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
