import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import type { ModelStatus } from '@/lib/model';
import { axeViolations } from '@/test/axe';
import { SLOW_AFTER, ScanningView } from './ScanningView';

function renderScanning(model: ModelStatus = { state: 'ready' }, onCancel = vi.fn()) {
  const view = render(
    <ScanningView
      photoUrl="blob:photo"
      headingRef={createRef()}
      model={model}
      onCancel={onCancel}
    />,
  );
  return { ...view, onCancel };
}

const SLOW_TEXT = 'This is taking longer than usual. You can cancel and try again.';

describe('ScanningView', () => {
  afterEach(() => vi.useRealTimers());

  it('says so when a scan takes longer than usual', () => {
    vi.useFakeTimers();
    renderScanning();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    act(() => vi.advanceTimersByTime(SLOW_AFTER));
    expect(screen.getByRole('status')).toHaveTextContent(SLOW_TEXT);
  });

  it('does not call a model download slow; it shows its progress instead', () => {
    vi.useFakeTimers();
    const { rerender } = renderScanning({ state: 'loading', progress: null });
    act(() => vi.advanceTimersByTime(SLOW_AFTER));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    // Size unknown: the bar has no value, so it reads as "busy".
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('value');

    // The clock starts again once identifying begins.
    rerender(
      <ScanningView
        photoUrl="blob:photo"
        headingRef={createRef()}
        model={{ state: 'ready' }}
        onCancel={vi.fn()}
      />,
    );
    act(() => vi.advanceTimersByTime(SLOW_AFTER - 1));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('cancels with Escape or the Cancel button', () => {
    const { onCancel } = renderScanning();
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it('has no detectable accessibility violations, downloading or not', async () => {
    const { container, unmount } = renderScanning({ state: 'loading', progress: 0.3 });
    expect(await axeViolations(container)).toEqual([]);
    unmount();
    const ready = renderScanning();
    expect(await axeViolations(ready.container)).toEqual([]);
  });
});
