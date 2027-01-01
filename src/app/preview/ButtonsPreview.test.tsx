import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { ButtonsPreview } from './ButtonsPreview';

describe('ButtonsPreview', () => {
  it('toggles the flash button', async () => {
    const user = userEvent.setup();
    render(<ButtonsPreview />);
    await user.click(screen.getByRole('button', { name: 'Flash', pressed: false }));
    expect(screen.getByRole('button', { name: 'Flash', pressed: true })).toBeInTheDocument();
  });

  it('shows the loading state and returns to normal', async () => {
    vi.useFakeTimers();
    try {
      render(<ButtonsPreview />);
      act(() => screen.getByRole('button', { name: 'See Details' }).click());
      expect(screen.getByRole('button', { name: 'See Details, loading' })).toBeInTheDocument();
      await act(() => vi.advanceTimersByTimeAsync(1500));
      expect(screen.getByRole('button', { name: 'See Details' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(<ButtonsPreview />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
