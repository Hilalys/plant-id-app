export const SERVICE_WORKER_URL = './sw.js';

type RegisterOptions = {
  /** Only the production build has a service worker; dev and tests skip it. */
  enabled: boolean;
  /** Defaults to the browser's; null when the browser has none. */
  container?: Pick<ServiceWorkerContainer, 'register'> | null;
};

/**
 * Registers the service worker that keeps the app working offline. Never
 * throws: if the browser has no service workers, or registering fails, the
 * app works as before, online only.
 */
export async function registerServiceWorker({
  enabled,
  container = defaultContainer(),
}: RegisterOptions): Promise<boolean> {
  if (!enabled || !container) return false;
  try {
    await container.register(SERVICE_WORKER_URL);
    return true;
  } catch (error) {
    console.warn('Offline support is not available:', error);
    return false;
  }
}

function defaultContainer(): ServiceWorkerContainer | null {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator
    ? navigator.serviceWorker
    : null;
}
