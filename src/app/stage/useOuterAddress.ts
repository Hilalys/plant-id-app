import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { outerWindow } from './phoneFrame';

/**
 * Inside the phone frame, keeps the browser's address and title on the screen
 * being shown, so reloading, bookmarking and sharing a link work as usual.
 * Also tells it when the camera is on the screen, for the phone's buttons.
 */
export function useOuterAddress(camera = false) {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    const outer = outerWindow();
    if (!outer) return;
    outer.history.replaceState(null, '', `#${pathname}${search}${hash}`);
    outer.document.title = document.title;
  }, [pathname, search, hash]);

  useEffect(() => {
    outerWindow()?.document.documentElement.toggleAttribute('data-phone-camera', camera);
  }, [camera]);
}
