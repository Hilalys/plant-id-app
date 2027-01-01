import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('is named by its label, not by the icon', () => {
    render(<IconButton icon="back" label="Back" />);
    const button = screen.getByRole('button', { name: 'Back' });
    expect(button).toHaveAttribute('type', 'button');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('runs its action from pointer and keyboard', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconButton icon="close" label="Close" onClick={onClick} />);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('works as a toggle with a stable name', () => {
    const { rerender } = render(<IconButton icon="flash" label="Flash" pressed={false} />);
    expect(screen.getByRole('button', { name: 'Flash', pressed: false })).toBeInTheDocument();

    rerender(<IconButton icon="flash" label="Flash" pressed />);
    expect(screen.getByRole('button', { name: 'Flash', pressed: true })).toBeInTheDocument();
  });

  it('is not a toggle unless pressed is given', () => {
    render(<IconButton icon="search" label="Search" />);
    expect(screen.getByRole('button', { name: 'Search' })).not.toHaveAttribute('aria-pressed');
  });

  it('can be disabled', () => {
    render(<IconButton icon="camera" label="Take photo" disabled />);
    expect(screen.getByRole('button', { name: 'Take photo' })).toBeDisabled();
  });

  it('draws yes and no answers as filled circles', () => {
    render(
      <>
        <IconButton icon="thumb-up" label="Yes" variant="confirm" pressed={false} />
        <IconButton icon="thumb-up" label="No" variant="reject" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Yes' }).className).toMatch(/confirm/);
    expect(screen.getByRole('button', { name: 'No' }).className).toMatch(/reject/);
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <>
        <IconButton icon="back" label="Back" />
        <IconButton icon="close" label="Close" variant="surface" />
        <IconButton icon="flash" label="Flash" variant="surface" pressed />
        <IconButton icon="history" label="Scan history" disabled />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
