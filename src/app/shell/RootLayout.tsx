import { Outlet, ScrollRestoration } from 'react-router-dom';
import { StatusBar } from '@/app/stage/StatusBar';
import { usePhoneButtons } from '@/app/stage/phoneButtons';
import { useOuterAddress } from '@/app/stage/useOuterAddress';
import { useCameraScreen, useRouteAnnouncements } from './useRouteAnnouncements';

/** Wraps every route: page titles, focus after navigation, scroll position. */
export function RootLayout() {
  useRouteAnnouncements();
  useOuterAddress(useCameraScreen());
  usePhoneButtons();
  return (
    <>
      <Outlet />
      <StatusBar />
      <ScrollRestoration />
    </>
  );
}
