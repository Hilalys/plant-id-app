import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { ScanModes } from './ScanModes';
import type { ScanMode } from './scanModeList';

describe('ScanModes', () => {
  it('lists the four modes in order, with the selected one pressed', () => {
    render(<ScanModes selected="identify" onSelect={vi.fn()} />);
    const group = screen.getByRole('group', { name: 'Scan mode' });
    expect(Array.from(group.querySelectorAll('button'), (b) => b.firstChild?.textContent)).toEqual([
      'Multiple',
      'Identify',
      'Mushroom',
      'Diagnose',
    ]);
    expect(screen.getByRole('button', { name: 'Identify' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Multiple' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('selects a mode by keyboard or tap', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<ScanModes selected="identify" onSelect={onSelect} />);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Multiple' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'multiple' }));

    await user.click(screen.getByRole('button', { name: 'Identify' }));
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ model: 'plant' }));
  });

  it('keeps an unavailable mode focusable, tagged "Soon", and reports a tap on it', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onUnavailable = vi.fn();
    const modes: ScanMode[] = [
      {
        id: 'identify',
        label: 'Identify',
        available: true,
        model: 'plant',
        subject: 'plant',
        heading: '',
        hint: '',
      },
      {
        id: 'diagnose',
        label: 'Diagnose',
        available: false,
        model: 'disease',
        subject: 'plant',
        heading: '',
        hint: '',
      },
    ];
    render(
      <ScanModes
        selected="identify"
        onSelect={onSelect}
        onUnavailable={onUnavailable}
        modes={modes}
      />,
    );

    const later = screen.getByRole('button', { name: 'Diagnose Soon' });
    expect(later).toHaveAttribute('aria-disabled', 'true');
    await user.click(later);
    expect(onUnavailable).toHaveBeenCalledWith(expect.objectContaining({ id: 'diagnose' }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(<ScanModes selected="identify" onSelect={vi.fn()} />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
