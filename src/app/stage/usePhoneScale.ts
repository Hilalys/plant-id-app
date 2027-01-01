import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

/** The biggest scale, up to full size, at which the phone fits its space. */
export function fitScale(space: Size, phone: Size): number {
  if (!phone.width || !phone.height) return 1; // Not laid out yet.
  return Math.min(1, space.width / phone.width, space.height / phone.height);
}

interface Size {
  width: number;
  height: number;
}

/** Follows the window, so the whole phone always fits and keeps its proportions. */
export function usePhoneScale(
  space: RefObject<HTMLElement | null>,
  phone: RefObject<HTMLElement | null>,
): number {
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const fit = () => {
      if (!space.current || !phone.current) return;
      setScale(
        fitScale(
          { width: space.current.clientWidth, height: space.current.clientHeight },
          // The size before scaling: transforms don't change it.
          { width: phone.current.offsetWidth, height: phone.current.offsetHeight },
        ),
      );
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [space, phone]);

  return scale;
}
