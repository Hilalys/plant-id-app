import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { axeViolations } from '@/test/axe';
import { LightMeterPage } from './LightMeterPage';

function fakeCamera(fail?: string) {
  const track = { stop: vi.fn(), getCapabilities: () => ({}) };
  const stream = { getTracks: () => [track], getVideoTracks: () => [track] };
  const getUserMedia = fail
    ? vi.fn().mockRejectedValue(new DOMException('no', fail))
    : vi.fn().mockResolvedValue(stream);
  return { getUserMedia } as unknown as MediaDevices;
}

function renderMeter(mediaDevices: MediaDevices, brightness = 140) {
  return render(
    <MemoryRouter>
      <LightMeterPage mediaDevices={mediaDevices} read={() => brightness} />
    </MemoryRouter>,
  );
}

describe('LightMeterPage', () => {
  it('explains before asking for the camera, and offers a check by eye', async () => {
    const mediaDevices = fakeCamera();
    const { container } = renderMeter(mediaDevices);
    expect(screen.getByRole('heading', { level: 1, name: 'Light Meter' })).toBeInTheDocument();
    expect(screen.getByText(/nothing is saved/)).toBeInTheDocument();
    expect(mediaDevices.getUserMedia).not.toHaveBeenCalled();
    expect(screen.getByText(/rough guide/)).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Check the light by eye' }));
    const help = screen.getByRole('dialog', { name: 'Check the light by eye' });
    expect(within(help).getByText(/Sharp, dark shadow/)).toBeInTheDocument();
  });

  it('reads the light, shows the level in words and names plants that like it', async () => {
    const user = userEvent.setup();
    const { container } = renderMeter(fakeCamera(), 140);
    await user.click(screen.getByRole('button', { name: 'Turn on camera' }));

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Bright indirect light' }),
    ).toBeInTheDocument();
    const meter = screen.getByRole('list', { name: 'Light level, dim to bright' });
    expect(within(meter).getAllByRole('listitem')[2]).toHaveAttribute('aria-current', 'true');
    expect(screen.getByText(/Plants that like this/)).toBeInTheDocument();
    expect(
      await screen.findByText('Bright indirect light.', {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('says when the camera is not allowed', async () => {
    const user = userEvent.setup();
    renderMeter(fakeCamera('NotAllowedError'));
    await user.click(screen.getByRole('button', { name: 'Turn on camera' }));
    expect(await screen.findByText(/Camera access isn’t allowed/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
