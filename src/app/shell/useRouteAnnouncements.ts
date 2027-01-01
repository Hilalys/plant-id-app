import { useEffect, useRef } from 'react';
import { useLocation, useMatches } from 'react-router-dom';

export type RouteHandle = {
  /** The page title, or a function of the route's params (e.g. the plant's name). */
  title?: string | ((params: Readonly<Record<string, string | undefined>>) => string);
  /** A dark camera screen: the drawn phone's buttons turn light on dark. */
  camera?: boolean;
};

const APP_NAME = 'Plant ID';

function isRouteHandle(handle: unknown): handle is RouteHandle {
  return typeof handle === 'object' && handle !== null && 'title' in handle;
}

/** The deepest matched route's `handle.title`, if any. */
export function useRouteTitle(): string | undefined {
  const matches = useMatches();
  for (let i = matches.length - 1; i >= 0; i -= 1) {
    const match = matches[i];
    const handle = match?.handle;
    if (match && isRouteHandle(handle) && handle.title) {
      return typeof handle.title === 'function' ? handle.title(match.params) : handle.title;
    }
  }
  return undefined;
}

/** Whether the current screen shows the camera. */
export function useCameraScreen(): boolean {
  return useMatches().some(({ handle }) => isRouteHandle(handle) && handle.camera === true);
}

/**
 * After each navigation (not the first load): set the document title and move
 * focus to the new page's h1, so screen readers announce the page and keyboard
 * users continue from the top of it (WCAG 2.4.2, 2.4.3).
 */
export function useRouteAnnouncements() {
  const { pathname } = useLocation();
  const title = useRouteTitle();
  const firstRender = useRef(true);

  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const heading = document.querySelector<HTMLElement>('main h1');
    if (!heading) return;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }, [pathname]);
}
