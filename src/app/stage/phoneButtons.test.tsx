import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { Sheet } from '@/design-system/components/Sheet';
import { pressPhoneButton, usePhoneButtons } from './phoneButtons';
import type { PhoneButton } from './phoneButtons';

function Screen({
  name,
  sheet,
}: {
  name: string;
  sheet?: { onBack?: () => void; onClose: () => void };
}) {
  usePhoneButtons();
  return (
    <>
      <h1>{name}</h1>
      {sheet && (
        <Sheet open title="A sheet" onClose={sheet.onClose} onBack={sheet.onBack}>
          Text
        </Sheet>
      )}
    </>
  );
}

function renderAt(entries: string[], sheet?: { onBack?: () => void; onClose: () => void }) {
  // The browser's history, as React Router leaves it.
  window.history.replaceState({ idx: entries.length - 1 }, '');
  const router = createMemoryRouter(
    [
      { path: '/', element: <Screen name="Home" /> },
      { path: '/garden', element: <Screen name="Garden" /> },
      { path: '/plant', element: <Screen name="Plant" {...(sheet && { sheet })} /> },
    ],
    { initialEntries: entries },
  );
  render(<RouterProvider router={router} />);
}

const press = (button: PhoneButton) => pressPhoneButton(window, button);
const heading = (name: string) =>
  waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(name));

describe('the phone’s Back and Home buttons', () => {
  beforeEach(() => {
    const frame = document.createElement('iframe');
    frame.setAttribute('data-phone-frame', '');
    vi.spyOn(window, 'frameElement', 'get').mockReturnValue(frame);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '');
  });

  it('goes back to the screen before', async () => {
    renderAt(['/garden', '/plant']);
    press('back');
    await heading('Garden');
  });

  it('goes Home when the app was opened on this screen', async () => {
    renderAt(['/plant']);
    press('back');
    await heading('Home');
  });

  it('goes Home from anywhere', async () => {
    renderAt(['/garden', '/plant']);
    press('home');
    await heading('Home');
  });

  it('closes an open sheet first, and stays on the screen', async () => {
    const onClose = vi.fn();
    renderAt(['/garden', '/plant'], { onClose });
    press('back');
    expect(onClose).toHaveBeenCalledOnce();
    await heading('Plant');
  });

  it('goes one step back in a sheet with steps', () => {
    const sheet = { onClose: vi.fn(), onBack: vi.fn() };
    renderAt(['/garden', '/plant'], sheet);
    press('back');
    expect(sheet.onBack).toHaveBeenCalledOnce();
    expect(sheet.onClose).not.toHaveBeenCalled();
  });
});
