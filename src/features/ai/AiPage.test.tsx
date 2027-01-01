import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { clearChats, getChats, NEVER_EAT } from '@/lib/assistant';
import { axeViolations } from '@/test/axe';
import { AiPage } from './AiPage';
import { dayLabel } from './chatUtils';

function renderAi() {
  return render(
    <MemoryRouter>
      <AiPage typingDelay={0} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  clearChats();
});

describe('AI Bot', () => {
  it('lets a tap pause and play the moving orb', async () => {
    const user = userEvent.setup();
    renderAi();
    await user.click(screen.getByRole('button', { name: 'Pause the animation' }));
    await user.click(screen.getByRole('button', { name: 'Play the animation' }));
    expect(screen.getByRole('button', { name: 'Pause the animation' })).toBeInTheDocument();
  });

  it('starts with the prompt, a demo note and the suggested questions from the frame', async () => {
    const { container } = renderAi();
    expect(screen.getByRole('heading', { level: 1, name: 'AI Bot' })).toBeInTheDocument();
    expect(screen.getByText('Stumbled upon something green or wild? Just Ask')).toBeInTheDocument();
    expect(screen.getByText(/never says anything is safe to eat/)).toBeInTheDocument();
    const suggestions = within(screen.getByRole('list', { name: 'Suggested questions' }));
    expect(suggestions.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Is this plant toxic?',
      'Is this mushroom edible?',
      'What’s wrong with my plant?',
    ]);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('answers a typed question from the app’s notes, with a link to the plant', async () => {
    const user = userEvent.setup();
    const { container } = renderAi();
    await user.type(
      screen.getByRole('textbox', { name: 'Your question' }),
      'How much light and water does a monstera need?',
    );
    await user.click(screen.getByRole('button', { name: 'Send' }));

    const log = screen.getByRole('log', { name: 'Chat' });
    expect(await within(log).findByText('Light:')).toBeInTheDocument();
    expect(within(log).getByText(/How much light and water/)).toBeInTheDocument();
    expect(within(log).getByRole('link', { name: 'Monstera page' })).toHaveAttribute(
      'href',
      '/plants/monstera-deliciosa',
    );
    expect(screen.getByRole('textbox', { name: 'Your question' })).toHaveValue('');
    expect(screen.queryByRole('list', { name: 'Suggested questions' })).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('never calls a mushroom edible', async () => {
    const user = userEvent.setup();
    renderAi();
    await user.click(screen.getByRole('button', { name: 'Is this mushroom edible?' }));
    expect(await screen.findByText(NEVER_EAT)).toBeInTheDocument();
  });

  it('shows typing before the answer', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <MemoryRouter>
          <AiPage typingDelay={700} />
        </MemoryRouter>,
      );
      await user.click(screen.getByRole('button', { name: 'What’s wrong with my plant?' }));
      expect(screen.getByText('AI Bot is typing…')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
      act(() => vi.advanceTimersByTime(700));
      expect(screen.queryByText('AI Bot is typing…')).not.toBeInTheDocument();
      expect(screen.getByText(/Yellow lower leaves/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps chats in History and reopens them', async () => {
    const user = userEvent.setup();
    renderAi();
    await user.click(screen.getByRole('button', { name: 'Is this plant toxic?' }));
    await screen.findByText(/Which plant\?/);
    expect(getChats()[0]?.title).toBe('Is this plant toxic?');

    await user.click(screen.getByRole('button', { name: 'History' }));
    let dialog = screen.getByRole('dialog', { name: 'History' });
    await user.click(within(dialog).getByRole('button', { name: 'New chat' }));
    expect(screen.getByText('Stumbled upon something green or wild? Just Ask')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'History' }));
    dialog = screen.getByRole('dialog', { name: 'History' });
    expect(within(dialog).getByRole('heading', { name: 'Today' })).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Is this plant toxic?' }));
    expect(screen.getByText(/Which plant\?/)).toBeInTheDocument();
  });

  it('labels days as in the History frame', () => {
    const now = new Date(2026, 11, 19, 12).getTime();
    expect(dayLabel(now - 1000, now)).toBe('Today');
    expect(dayLabel(new Date(2026, 11, 18, 23).getTime(), now)).toBe('Yesterday');
    expect(dayLabel(new Date(2026, 11, 16, 9).getTime(), now)).toBe('3 days ago');
    expect(dayLabel(new Date(2026, 10, 2).getTime(), now)).toBe('2 Nov');
  });
});
