import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DIAGNOSE_CROPS } from '@/data/leafConditions';
import type { ClassifyResponse, ModelStatus, ModelStatusSource } from '@/lib/model';
import { axeViolations } from '@/test/axe';
import { ResultPage } from './result/ResultPage';
import { cameraMessage } from './cameraMessages';
import { ScanPage } from './ScanPage';
import type { ScanPageProps } from './ScanPage';

function fakeCamera({ torch = false, fail }: { torch?: boolean; fail?: string } = {}) {
  const track = {
    stop: vi.fn(),
    getCapabilities: () => (torch ? { torch: true } : {}),
    applyConstraints: vi.fn().mockResolvedValue(undefined),
  };
  const stream = { getTracks: () => [track], getVideoTracks: () => [track] };
  const getUserMedia = fail
    ? vi.fn().mockRejectedValue(new DOMException('no', fail))
    : vi.fn().mockResolvedValue(stream);
  return { track, mediaDevices: { getUserMedia } as unknown as MediaDevices };
}

const permissions = (state: PermissionState) =>
  ({ query: vi.fn().mockResolvedValue({ state }) }) as unknown as Permissions;

/** Identification that stays "in progress" unless a test answers it. */
const pending = () => vi.fn(() => new Promise<ClassifyResponse>(() => {}));

const result = (
  confident: boolean,
  predictions: [string, number][] = [['Monstera deliciosa', 0.92]],
  quality = { dark: false, blurry: false },
): ClassifyResponse => ({
  type: 'result',
  id: 1,
  confident,
  quality,
  predictions: predictions.map(([label, score]) => ({ label, score })),
});

/** A model status the test can change; `prepare` records the preload request. */
function fakeModel(initial: ModelStatus = { state: 'ready' }) {
  let status = initial;
  const listeners = new Set<() => void>();
  const source: ModelStatusSource = {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => status,
    prepare: vi.fn(),
  };
  const set = (next: ModelStatus) => {
    status = next;
    act(() => listeners.forEach((listener) => listener()));
  };
  return { source, set };
}

const photoFile = () => new File(['x'], 'fern.jpg', { type: 'image/jpeg' });

function renderScan(props: ScanPageProps, path = '/scan') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/scan"
          element={
            <ScanPage
              permissions={permissions('prompt')}
              identify={pending()}
              models={() => fakeModel().source}
              {...props}
            />
          }
        />
        <Route path="/scan/result" element={<ResultPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  URL.createObjectURL = vi.fn(() => 'blob:photo');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ScanPage', () => {
  it('explains privacy before asking for the camera', async () => {
    const user = userEvent.setup();
    const { mediaDevices } = fakeCamera();
    renderScan({ mediaDevices });

    expect(screen.getByRole('heading', { level: 1, name: 'Identify a plant' })).toBeInTheDocument();
    expect(
      screen.getByText('Photos stay on this device. Nothing is uploaded.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Take photo' })).toBeDisabled();
    expect(mediaDevices.getUserMedia).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Turn on camera' }));
    expect(mediaDevices.getUserMedia).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('button', { name: 'Take photo' })).toBeEnabled();
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('starts the camera by itself when it was allowed before', async () => {
    const { mediaDevices } = fakeCamera();
    renderScan({ mediaDevices, permissions: permissions('granted') });
    expect(await screen.findByRole('button', { name: 'Take photo' })).toBeEnabled();
  });

  it('takes a photo, stops the camera and moves focus to the result', async () => {
    const user = userEvent.setup();
    const { mediaDevices, track } = fakeCamera();
    const captureFrame = vi.fn().mockResolvedValue(new Blob(['x'], { type: 'image/jpeg' }));
    const identify = pending();
    renderScan({ mediaDevices, permissions: permissions('granted'), captureFrame, identify });

    await user.click(await screen.findByRole('button', { name: 'Take photo' }));
    expect(captureFrame).toHaveBeenCalled();
    expect(track.stop).toHaveBeenCalled();
    expect(identify).toHaveBeenCalledWith([await captureFrame.mock.results[0]?.value], 'identify');
    expect(screen.getByRole('heading', { level: 2, name: 'Scanning' })).toHaveFocus();
    expect(
      screen.getByText('We try to identify the plant based on the photo you took.'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Identifying your photo.');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(mediaDevices.getUserMedia).toHaveBeenCalledTimes(2);
    expect(await screen.findByRole('button', { name: 'Take photo' })).toBeEnabled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:photo');
  });

  it('says so when a photo could not be taken', async () => {
    const user = userEvent.setup();
    const { mediaDevices } = fakeCamera();
    const captureFrame = vi.fn().mockRejectedValue(new Error('no frame'));
    renderScan({ mediaDevices, permissions: permissions('granted'), captureFrame });

    await user.click(await screen.findByRole('button', { name: 'Take photo' }));
    expect(screen.getByText(/The photo didn't work/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Take photo' })).toBeEnabled();
  });

  it('switches the light where the camera has one', async () => {
    const user = userEvent.setup();
    const { mediaDevices, track } = fakeCamera({ torch: true });
    renderScan({ mediaDevices, permissions: permissions('granted') });

    const flash = await screen.findByRole('button', { name: 'Flash' });
    expect(flash).toHaveAttribute('aria-pressed', 'false');
    await user.click(flash);
    expect(track.applyConstraints).toHaveBeenCalledWith({ advanced: [{ torch: true }] });
    expect(flash).toHaveAttribute('aria-pressed', 'true');
  });

  it('hides the light button when the camera has none', async () => {
    const { mediaDevices } = fakeCamera();
    renderScan({ mediaDevices, permissions: permissions('granted') });
    await screen.findByRole('button', { name: 'Take photo' });
    expect(screen.queryByRole('button', { name: 'Flash' })).not.toBeInTheDocument();
  });

  it('explains a refused camera and offers another try and a photo', async () => {
    const user = userEvent.setup();
    const { mediaDevices } = fakeCamera({ fail: 'NotAllowedError' });
    renderScan({ mediaDevices });

    await user.click(screen.getByRole('button', { name: 'Turn on camera' }));
    expect(
      await screen.findByRole('heading', { level: 2, name: 'The camera is off' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose a photo' })).toBeInTheDocument();
  });

  it('works without any camera: photo upload is the way in', async () => {
    const user = userEvent.setup();
    renderScan({ mediaDevices: undefined });

    expect(
      screen.getByRole('heading', { level: 2, name: 'No camera available' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();

    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());
    expect(screen.getByRole('heading', { name: 'Scanning' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'No camera available' }),
    ).toBeInTheDocument();
  });

  it('comes back to the camera with a result card that opens the full result', async () => {
    const user = userEvent.setup();
    const { mediaDevices } = fakeCamera();
    const captureFrame = vi.fn().mockResolvedValue(new Blob(['x'], { type: 'image/jpeg' }));
    renderScan({
      mediaDevices,
      permissions: permissions('granted'),
      captureFrame,
      identify: vi.fn().mockResolvedValue(result(true)),
    });
    await user.click(await screen.findByRole('button', { name: 'Take photo' }));

    const card = await screen.findByRole('link', { name: /Monstera.*Very likely match/ });
    expect(card).toHaveFocus();
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Monstera. Very likely match.');
    expect(screen.queryByRole('heading', { name: 'Scanning' })).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Take photo' })).toBeEnabled();
    expect(mediaDevices.getUserMedia).toHaveBeenCalledTimes(2);

    await user.click(card);
    expect(screen.getByRole('heading', { level: 1, name: 'Scan Result' })).toBeInTheDocument();
  });

  it('shows only the result after an upload, and the shutter starts the next scan', async () => {
    const user = userEvent.setup();
    const { mediaDevices } = fakeCamera();
    renderScan({ mediaDevices, identify: vi.fn().mockResolvedValue(result(true)) });
    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());

    const card = await screen.findByRole('link', { name: /Monstera/ });
    expect(screen.queryByRole('button', { name: 'Turn on camera' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Choose a photo' })).not.toBeInTheDocument();
    expect(mediaDevices.getUserMedia).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Take photo' }));
    expect(card).not.toBeInTheDocument();
    expect(mediaDevices.getUserMedia).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Take photo' })).toHaveFocus();
  });

  it('says on the card when it is not sure', async () => {
    const user = userEvent.setup();
    const unsure = result(false, [['Pothos chinensis', 0.34]]);
    renderScan({ mediaDevices: undefined, identify: vi.fn().mockResolvedValue(unsure) });
    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());
    expect(
      await screen.findByRole('link', {
        name: /We're not sure what this is.*See possible matches/,
      }),
    ).toBeInTheDocument();
  });

  it('offers another try when identification fails', async () => {
    const user = userEvent.setup();
    const identify = vi
      .fn()
      .mockResolvedValueOnce({ type: 'error', id: 1, message: 'wasm failed' })
      .mockResolvedValueOnce(result(true));
    renderScan({ mediaDevices: undefined, identify });
    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());

    expect(
      await screen.findByRole('heading', { level: 2, name: "Identification didn't work" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/wasm failed/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: /Monstera/ })).toBeInTheDocument();
    expect(identify).toHaveBeenCalledTimes(2);
  });

  it('says when a scan failed because the device is offline', async () => {
    const user = userEvent.setup();
    const identify = vi.fn().mockResolvedValue({ type: 'error', id: 1, message: 'fetch failed' });
    renderScan({ mediaDevices: undefined, identify, isOnline: () => false });
    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());

    expect(
      await screen.findByRole('heading', { level: 2, name: "You're offline" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/downloads the first time you scan/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('starts loading the model when the screen opens', () => {
    const model = fakeModel({ state: 'idle' });
    renderScan({ mediaDevices: undefined, models: () => model.source });
    expect(model.source.prepare).toHaveBeenCalledTimes(1);
  });

  it('shows the model download on the first scan, then identifies', async () => {
    const user = userEvent.setup();
    const model = fakeModel({ state: 'loading', progress: 0.4 });
    renderScan({ mediaDevices: undefined, models: () => model.source });
    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());

    const progress = screen.getByRole('progressbar', {
      name: 'Getting the plant identifier ready. This happens once.',
    });
    expect(progress).toHaveAttribute('value', '0.4');
    expect(screen.getAllByRole('status')[0]).toHaveTextContent(
      'Getting the plant identifier ready.',
    );

    model.set({ state: 'ready' });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Identifying your photo.');
  });

  it('cancels a scan with Escape and puts focus back on the shutter', async () => {
    const user = userEvent.setup();
    const { mediaDevices } = fakeCamera();
    const captureFrame = vi.fn().mockResolvedValue(new Blob(['x'], { type: 'image/jpeg' }));
    renderScan({ mediaDevices, permissions: permissions('granted'), captureFrame });
    await user.click(await screen.findByRole('button', { name: 'Take photo' }));
    expect(screen.getByRole('heading', { name: 'Scanning' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('heading', { name: 'Scanning' })).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Take photo' })).toHaveFocus();
    expect(screen.getByText('Scan cancelled.')).toBeInTheDocument();
  });

  it('puts focus on the photo picker after cancelling when there is no camera', async () => {
    const user = userEvent.setup();
    renderScan({ mediaDevices: undefined });
    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByLabelText('Choose a photo from this device')).toHaveFocus();
  });

  it('ignores the answer for a photo that was already replaced', async () => {
    const user = userEvent.setup();
    let answer: (response: ClassifyResponse) => void = () => {};
    const identify = vi.fn(
      () =>
        new Promise<ClassifyResponse>((resolve) => {
          answer = resolve;
        }),
    );
    renderScan({ mediaDevices: undefined, identify });
    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    await act(async () => answer(result(true)));
    expect(screen.queryByRole('heading', { name: 'Monstera' })).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'No camera available' }),
    ).toBeInTheDocument();
  });

  it('switches mode and keeps the choice in the address', async () => {
    const user = userEvent.setup();
    renderScan({ mediaDevices: undefined });

    await user.click(screen.getByRole('button', { name: 'Multiple' }));
    expect(screen.getByRole('button', { name: 'Multiple' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Identify a plant from several photos' }),
    ).toBeInTheDocument();
  });

  it('opens in the mode named in the address, or Identify when it is unknown', () => {
    const { unmount } = renderScan({ mediaDevices: undefined }, '/scan?mode=multiple');
    expect(screen.getByRole('button', { name: 'Multiple' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    unmount();
    renderScan({ mediaDevices: undefined }, '/scan?mode=nonsense');
    expect(screen.getByRole('heading', { level: 1, name: 'Identify a plant' })).toBeInTheDocument();
  });

  it('checks a leaf with the disease model in Diagnose mode, and says so on the card', async () => {
    const user = userEvent.setup();
    const identify = vi.fn().mockResolvedValue(
      result(true, [
        ['Tomato___Late_blight', 0.8],
        ['Tomato___healthy', 0.2],
      ]),
    );
    renderScan({ mediaDevices: undefined, identify }, '/scan?mode=diagnose');
    expect(
      screen.getByRole('heading', { level: 1, name: "Check a plant's health" }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Diagnose' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.upload(screen.getByLabelText(/choose a photo/i), photoFile());
    expect(identify).toHaveBeenCalledWith([expect.any(File)], 'diagnose');
    expect(
      await screen.findByRole('link', {
        name: /Tomato.*Health score 20 \(1 Problem\)/,
      }),
    ).toBeInTheDocument();
  });

  it('says in Diagnose mode, before a photo is taken, which plants the check knows', () => {
    renderScan({ mediaDevices: undefined }, '/scan?mode=diagnose');
    const note = screen.getByText(/knows only 14 garden crops, not houseplants/);
    DIAGNOSE_CROPS.forEach((crop) => expect(note).toHaveTextContent(crop));
  });

  it('identifies with the mushroom model in Mushroom mode, with the warning as its hint', async () => {
    const user = userEvent.setup();
    const identify = vi
      .fn()
      .mockResolvedValue(result(true, [['Amanita phalloides (Deathcap)', 0.9]]));
    renderScan({ mediaDevices: undefined, identify }, '/scan?mode=mushroom');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Identify a mushroom' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Never touch or eat a mushroom based on this app/)).toBeVisible();
    expect(cameraMessage('idle', 'mushroom')?.title).toBe('Point your camera at a mushroom');
    await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());
    expect(identify).toHaveBeenCalledWith([expect.any(File)], 'mushroom');
    expect(
      await screen.findByRole('link', {
        name: /Death cap.*Possible match. Don't eat or touch it/,
      }),
    ).toBeInTheDocument();
  });

  describe('Multiple mode', () => {
    it('collects photos from the camera, then identifies them together', async () => {
      const user = userEvent.setup();
      const { mediaDevices } = fakeCamera();
      const blobs = [new Blob(['leaf']), new Blob(['flower'])];
      const captureFrame = vi.fn().mockResolvedValueOnce(blobs[0]).mockResolvedValueOnce(blobs[1]);
      const identify = vi.fn().mockResolvedValue(result(true));
      renderScan(
        { mediaDevices, permissions: permissions('granted'), captureFrame, identify },
        '/scan?mode=multiple',
      );

      const shutter = await screen.findByRole('button', { name: 'Take photo' });
      await user.click(shutter);
      await user.click(shutter);
      expect(identify).not.toHaveBeenCalled();
      expect(screen.getByRole('heading', { name: '2 of 3 photos' })).toBeInTheDocument();
      expect(screen.getAllByRole('status')[0]).toHaveTextContent('Photo 2 of 3 added.');

      await user.click(screen.getByRole('button', { name: 'Identify from 2 photos' }));
      expect(identify).toHaveBeenCalledWith(blobs, 'multiple');
      expect(await screen.findByRole('link', { name: /Monstera/ })).toHaveFocus();
      expect(screen.queryByRole('heading', { name: /of 3 photos/ })).not.toBeInTheDocument();
    });

    it('adds photos from the device, removes one, and stops at three', async () => {
      const user = userEvent.setup();
      const identify = pending();
      renderScan({ mediaDevices: undefined, identify }, '/scan?mode=multiple');
      const picker = screen.getByLabelText('Choose a photo from this device');

      await user.upload(picker, photoFile());
      await user.upload(picker, photoFile());
      await user.upload(picker, photoFile());
      expect(screen.getByRole('heading', { name: '3 of 3 photos' })).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: 'Add a photo from this device' }),
      ).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Remove photo 3' }));
      expect(screen.getByRole('heading', { name: '2 of 3 photos' })).toBeInTheDocument();
      expect(screen.getAllByRole('status')[0]).toHaveTextContent('Photo 3 removed.');
      expect(identify).not.toHaveBeenCalled();
    });

    it('lets go of the collected photos when another mode is chosen', async () => {
      const user = userEvent.setup();
      renderScan({ mediaDevices: undefined }, '/scan?mode=multiple');
      await user.upload(screen.getByLabelText('Choose a photo from this device'), photoFile());

      await user.click(screen.getByRole('button', { name: 'Identify' }));
      expect(screen.queryByRole('heading', { name: /of 3 photos/ })).not.toBeInTheDocument();
      expect(URL.revokeObjectURL).toHaveBeenCalled();
    });
  });

  it('stops the camera when the screen closes', async () => {
    const { mediaDevices, track } = fakeCamera();
    const { unmount } = renderScan({ mediaDevices, permissions: permissions('granted') });
    await screen.findByRole('button', { name: 'Take photo' });
    unmount();
    expect(track.stop).toHaveBeenCalled();
  });

  it('links to scan history', () => {
    renderScan({ mediaDevices: undefined });
    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute('href', '/history');
  });

  it('has no detectable accessibility violations, live or not', async () => {
    const { container, unmount } = renderScan({ mediaDevices: fakeCamera().mediaDevices });
    expect(await axeViolations(container)).toEqual([]);
    unmount();

    const live = renderScan({
      mediaDevices: fakeCamera({ torch: true }).mediaDevices,
      permissions: permissions('granted'),
    });
    await screen.findByRole('button', { name: 'Flash' });
    expect(await axeViolations(live.container)).toEqual([]);
  });
});
