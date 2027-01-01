import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { PhotoTray } from './PhotoTray';
import type { TrayPhoto } from './PhotoTray';

const photo = (n: number): TrayPhoto => ({ url: `blob:${n}`, blob: new Blob([String(n)]) });

function renderTray(photos: TrayPhoto[]) {
  const handlers = { onRemove: vi.fn(), onAdd: vi.fn(), onIdentify: vi.fn() };
  const view = render(<PhotoTray photos={photos} {...handlers} />);
  return { ...handlers, ...view };
}

describe('PhotoTray', () => {
  it('invites up to three photos and offers the picker before the first one', async () => {
    const user = userEvent.setup();
    const { onAdd } = renderTray([]);
    expect(
      screen.getByRole('heading', { name: 'Add up to 3 photos of one plant' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Identify/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add a photo from this device' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('counts the photos, removes one, and identifies from all of them', async () => {
    const user = userEvent.setup();
    const { onRemove, onIdentify } = renderTray([photo(1), photo(2)]);
    expect(screen.getByRole('heading', { name: '2 of 3 photos' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove photo 2' }));
    expect(onRemove).toHaveBeenCalledWith(1);

    await user.click(screen.getByRole('button', { name: 'Identify from 2 photos' }));
    expect(onIdentify).toHaveBeenCalledTimes(1);
  });

  it('hides the "+" slot once there are three photos', () => {
    renderTray([photo(1), photo(2), photo(3)]);
    expect(
      screen.queryByRole('button', { name: 'Add a photo from this device' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Identify from 3 photos' })).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderTray([photo(1)]);
    expect(await axeViolations(container)).toEqual([]);
  });
});
