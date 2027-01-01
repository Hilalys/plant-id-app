import 'fake-indexeddb/auto';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { addToGarden, listGarden } from '@/lib/storage';
import { closeDatabase } from '@/lib/storage/database';
import { axeViolations } from '@/test/axe';
import { GardenPage } from './GardenPage';
import { ScannedPlantPage } from './ScannedPlantPage';

// jsdom's Blob doesn't survive the fake database, so the photo is stubbed.
vi.mock('@/features/scan/result/usePhotoUrl', () => ({
  usePhotoUrl: (photo: unknown) => (photo ? 'data:image/jpeg;base64,eA==' : undefined),
}));

const NAME = 'Capsicum chinense';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/garden" element={<GardenPage />} />
        <Route path="/garden/scans/:name" element={<ScannedPlantPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(async () => {
  await closeDatabase();
  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase('plant-id');
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
  });
});

describe('a scanned plant without care notes', () => {
  it('opens from the Garden with your photo and Edit and Reminders', async () => {
    const user = userEvent.setup();
    await addToGarden(NAME, 1_000, 'scan', new Blob(['x'], { type: 'image/jpeg' }));
    const { container } = renderAt('/garden');

    await user.click(await screen.findByRole('link', { name: new RegExp(NAME) }));
    expect(await screen.findByRole('heading', { level: 2, name: NAME })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Your scan' })).toBeInTheDocument();
    expect(screen.getByText(/can be wrong/)).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Reminders' })).toHaveAttribute(
      'href',
      expect.stringContaining('name=Capsicum'),
    );
    expect(screen.queryByRole('link', { name: 'Go to Garden' })).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Remove from Garden' }));
    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    expect((await listGarden()).map((entry) => [entry.plantId, entry.kind])).toEqual([
      [NAME, 'scan'],
    ]);
  });

  it('says so when it is not in the Garden', async () => {
    renderAt('/garden/scans/Nope');
    expect(await screen.findByText(/isn’t in your Garden/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to Garden' })).toBeInTheDocument();
  });
});
