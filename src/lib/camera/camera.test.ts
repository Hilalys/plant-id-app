import {
  cameraAlreadyAllowed,
  canUseCamera,
  classifyCameraError,
  setTorch,
  stopStream,
  savePhoto,
  supportsTorch,
} from './camera';

function track(overrides: Partial<MediaStreamTrack> = {}): MediaStreamTrack {
  return { stop: vi.fn(), ...overrides } as unknown as MediaStreamTrack;
}

describe('classifyCameraError', () => {
  it.each([
    ['NotAllowedError', 'denied'],
    ['SecurityError', 'denied'],
    ['NotFoundError', 'unavailable'],
    ['NotReadableError', 'unavailable'],
    ['OverconstrainedError', 'unavailable'],
    ['AbortError', 'error'],
  ])('%s → %s', (name, expected) => {
    expect(classifyCameraError(new DOMException('x', name))).toBe(expected);
  });

  it('treats unknown values as a general error', () => {
    expect(classifyCameraError('nope')).toBe('error');
    expect(classifyCameraError(undefined)).toBe('error');
  });
});

describe('canUseCamera', () => {
  it('needs getUserMedia', () => {
    expect(canUseCamera(undefined)).toBe(false);
    expect(canUseCamera({ getUserMedia: vi.fn() } as unknown as MediaDevices)).toBe(true);
  });
});

describe('cameraAlreadyAllowed', () => {
  const permissions = (state: PermissionState) =>
    ({ query: vi.fn().mockResolvedValue({ state }) }) as unknown as Permissions;

  it('is true only when the permission is granted', async () => {
    expect(await cameraAlreadyAllowed(permissions('granted'))).toBe(true);
    expect(await cameraAlreadyAllowed(permissions('prompt'))).toBe(false);
    expect(await cameraAlreadyAllowed(permissions('denied'))).toBe(false);
  });

  it('is false when the browser cannot tell', async () => {
    expect(await cameraAlreadyAllowed(undefined)).toBe(false);
    const throwing = { query: vi.fn().mockRejectedValue(new TypeError()) };
    expect(await cameraAlreadyAllowed(throwing as unknown as Permissions)).toBe(false);
  });
});

describe('torch', () => {
  it('is supported only when the camera reports it', () => {
    expect(supportsTorch(undefined)).toBe(false);
    expect(supportsTorch(track())).toBe(false);
    expect(supportsTorch(track({ getCapabilities: () => ({ torch: true }) as never }))).toBe(true);
    expect(supportsTorch(track({ getCapabilities: () => ({}) }))).toBe(false);
  });

  it('reports whether switching worked', async () => {
    const applyConstraints = vi.fn().mockResolvedValue(undefined);
    expect(await setTorch(track({ applyConstraints }), true)).toBe(true);
    expect(applyConstraints).toHaveBeenCalledWith({ advanced: [{ torch: true }] });

    const refusing = track({ applyConstraints: vi.fn().mockRejectedValue(new Error()) });
    expect(await setTorch(refusing, false)).toBe(false);
  });
});

describe('stopStream', () => {
  it('stops every track and accepts no stream', () => {
    const tracks = [track(), track()];
    stopStream({ getTracks: () => tracks } as unknown as MediaStream);
    tracks.forEach((t) => expect(t.stop).toHaveBeenCalled());
    expect(() => stopStream(null)).not.toThrow();
  });
});

describe('savePhoto', () => {
  it('downloads the photo with a dated name', () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    vi.stubGlobal('URL', { ...URL, createObjectURL: () => 'blob:photo', revokeObjectURL: vi.fn() });
    savePhoto(new Blob(['x']), new Date('2026-12-19T20:05:09Z'));
    const link = click.mock.contexts[0] as HTMLAnchorElement | undefined;
    expect(link?.download).toBe('plant-id-2026-12-19-20-05-09.jpg');
    expect(link?.href).toBe('blob:photo');
    expect(document.querySelector('a[download]')).toBeNull();
    vi.unstubAllGlobals();
    click.mockRestore();
  });
});
