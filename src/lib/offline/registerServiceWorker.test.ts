import { registerServiceWorker, SERVICE_WORKER_URL } from './registerServiceWorker';

function fakeContainer(register: () => Promise<unknown>) {
  return { register: vi.fn(register) } as unknown as Pick<ServiceWorkerContainer, 'register'>;
}

describe('registerServiceWorker', () => {
  it('registers the worker next to the page in the production build', async () => {
    const container = fakeContainer(() => Promise.resolve({}));
    await expect(registerServiceWorker({ enabled: true, container })).resolves.toBe(true);
    expect(container.register).toHaveBeenCalledWith(SERVICE_WORKER_URL);
  });

  it('does nothing in development and tests', async () => {
    const container = fakeContainer(() => Promise.resolve({}));
    await expect(registerServiceWorker({ enabled: false, container })).resolves.toBe(false);
    expect(container.register).not.toHaveBeenCalled();
  });

  it('does nothing when the browser has no service workers', async () => {
    await expect(registerServiceWorker({ enabled: true, container: null })).resolves.toBe(false);
  });

  it('keeps the app working when registering fails', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const container = fakeContainer(() => Promise.reject(new Error('blocked')));
    await expect(registerServiceWorker({ enabled: true, container })).resolves.toBe(false);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
