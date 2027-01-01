import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { axeViolations } from '@/test/axe';
import { Toast, TOAST_DURATION } from './Toast';

function Example({ first = 'Aloe vera removed.' }: { first?: string }) {
  const [message, setMessage] = useState(first);
  return (
    <>
      <button type="button" onClick={() => setMessage('Renamed to Ada.')}>
        Rename
      </button>
      <Toast message={message} onDismiss={() => setMessage('')} />
    </>
  );
}

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('Toast', () => {
  it('keeps an empty live region until there is a message', () => {
    const { rerender } = render(<Toast message="" onDismiss={() => {}} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    rerender(<Toast message="Aloe vera removed." onDismiss={() => {}} />);
    expect(screen.getByRole('status')).toHaveTextContent('Aloe vera removed.');
  });

  it('offers its action, which can take focus', async () => {
    const onAction = vi.fn();
    const { container } = render(
      <Toast
        message="Aloe vera removed."
        actionLabel="Undo"
        onAction={onAction}
        onDismiss={() => {}}
        focusAction
      />,
    );
    const undo = screen.getByRole('button', { name: 'Undo' });
    expect(undo).toHaveFocus();
    fireEvent.click(undo);
    expect(onAction).toHaveBeenCalledOnce();
    expect(await axeViolations(container)).toEqual([]);
  });

  describe('timing', () => {
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => void vi.useRealTimers());

    it('closes by itself after 8 seconds', () => {
      render(<Example />);
      wait(TOAST_DURATION - 1);
      expect(screen.getByRole('status')).toHaveTextContent('Aloe vera removed.');
      wait(1);
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('gives a new message its own full time', () => {
      render(<Example />);
      wait(TOAST_DURATION - 1000);
      fireEvent.click(screen.getByRole('button', { name: 'Rename' }));
      wait(TOAST_DURATION - 1);
      expect(screen.getByRole('status')).toHaveTextContent('Renamed to Ada.');
      wait(1);
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('waits while the keyboard is on its action, and closes with Escape', () => {
      const onDismiss = vi.fn();
      render(
        <Toast message="Removed." actionLabel="Undo" onAction={() => {}} onDismiss={onDismiss} />,
      );
      const undo = screen.getByRole('button', { name: 'Undo' });
      act(() => undo.focus());
      wait(TOAST_DURATION * 3);
      expect(onDismiss).not.toHaveBeenCalled();
      fireEvent.keyDown(undo, { key: 'Escape' });
      expect(onDismiss).toHaveBeenCalledOnce();
    });
  });

  it('shows one message at a time', () => {
    const { rerender } = render(<Example />);
    rerender(
      <>
        <Example />
        <Example first="Thanks for checking." />
      </>,
    );
    expect(screen.queryByText('Aloe vera removed.')).not.toBeInTheDocument();
    expect(screen.getByText('Thanks for checking.')).toBeInTheDocument();
  });
});
