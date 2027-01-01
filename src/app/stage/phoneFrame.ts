/**
 * The phone frame on bigger screens: the page shows a phone, and the
 * phone's screen is this same app in an inline frame, so heights, sheets and
 * fixed bars work exactly as on a real phone.
 */

/** Any window wider than an iPhone, but not a phone held sideways or a page zoomed far in. */
export const STAGE_QUERY = '(min-width: 500px) and (min-height: 500px)';

/** In the address, it asks for the app itself, without a phone around it. */
export const PHONE_PARAM = 'phone';

const PHONE_FRAME_ATTRIBUTE = 'data-phone-frame';

/** Marks the inline frame, so the app inside can tell where it is. */
export const phoneFrameProps = { [PHONE_FRAME_ATTRIBUTE]: '' };

/** For the outer element of a screen that starts with a photo or the camera: a light status bar. */
export const lightStatusBar = { 'data-status-bar': 'light' };

/** The page around the phone, when this app runs inside our phone frame. */
export function outerWindow(win: Window = window): Window | null {
  try {
    return win.frameElement?.hasAttribute(PHONE_FRAME_ATTRIBUTE) ? win.parent : null;
  } catch {
    return null; // Embedded by another site: not our frame.
  }
}

/** Whether this window may show the frame: not when it's a frame itself, or asked for the plain app. */
export function canShowPhone(win: Window = window): boolean {
  return (
    win.self === win.top &&
    typeof win.matchMedia === 'function' &&
    !new URLSearchParams(win.location.search).has(PHONE_PARAM)
  );
}

/** This page's address for the frame: same screen, marked as the app itself. */
export function phoneAddress({ pathname, hash }: Pick<Location, 'pathname' | 'hash'>): string {
  return `${pathname}?${PHONE_PARAM}${hash}`;
}

/**
 * Inside the frame: leave room for the camera and round corners while the
 * phone is drawn. In a small window the frame fills the page and they're gone.
 */
export function followPhoneFrame(win: Window = window): void {
  const query = outerWindow(win)?.matchMedia(STAGE_QUERY);
  if (!query) return;
  const update = () => win.document.documentElement.toggleAttribute('data-in-phone', query.matches);
  update();
  query.addEventListener('change', update);
}
