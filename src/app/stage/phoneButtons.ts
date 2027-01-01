import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { outerWindow } from './phoneFrame';

/** The phone's own buttons, pressed outside the app and answered inside it. */
export type PhoneButton = 'back' | 'home';

const eventName = (button: PhoneButton) => `phone:${button}`;

/** The page around the phone: tells the app in the frame that a button was pressed. */
export function pressPhoneButton(app: Window | null | undefined, button: PhoneButton) {
  app?.dispatchEvent(new Event(eventName(button)));
}

/** A sheet marks its own Back button with this, so the phone's Back goes one step back in it. */
const SHEET_BACK = '[data-sheet-back]';

/**
 * Closes the open sheet, or goes one step back in it, as Android does.
 * Returns false when no sheet is open.
 */
function goBackInSheet(): boolean {
  const sheet = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].pop();
  if (!sheet) return false;
  const back = sheet.querySelector<HTMLElement>(SHEET_BACK);
  if (back) back.click();
  // What Escape does.
  else sheet.dispatchEvent(new Event('cancel', { cancelable: true }));
  return true;
}

/** React Router numbers the screens visited; 0 is where the visitor came in. */
function hasPreviousScreen(): boolean {
  const state: unknown = window.history.state;
  return (
    typeof state === 'object' &&
    state !== null &&
    'idx' in state &&
    typeof state.idx === 'number' &&
    state.idx > 0
  );
}

/** Inside the phone frame: answers the phone's Back and Home buttons. */
export function usePhoneButtons() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!outerWindow()) return;
    const home = () => void navigate('/');
    const back = () => {
      if (goBackInSheet()) return;
      // Opened by a link: there's no screen before this one, so Back leads Home.
      if (hasPreviousScreen()) void navigate(-1);
      else void navigate('/', { replace: true });
    };
    window.addEventListener(eventName('home'), home);
    window.addEventListener(eventName('back'), back);
    return () => {
      window.removeEventListener(eventName('home'), home);
      window.removeEventListener(eventName('back'), back);
    };
  }, [navigate]);
}
