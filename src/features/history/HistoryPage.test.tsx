import 'fake-indexeddb/auto';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { recordScan } from '@/lib/storage';
import { closeDatabase } from '@/lib/storage/database';
import { axeViolations } from '@/test/axe';
import { HistoryPage } from './HistoryPage';

function renderHistory() {
  return render(
    <MemoryRouter initialEntries={['/scan', '/history']} initialIndex={1}>
      <Routes>
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/scan" element={<h1>Scan</h1>} />
        <Route path="/plants/:id" element={<h1>Plant page</h1>} />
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

describe('HistoryPage', () => {
  it('says there are no scans yet and offers to scan', async () => {
    const { container } = renderHistory();
    expect(screen.getByRole('heading', { level: 1, name: 'Scan History' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'No scans yet' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Scan a plant' })).toHaveAttribute('href', '/scan');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('lists scans newest first; known plants open their page', async () => {
    await recordScan({ label: 'Epipremnum aureum', score: 0.93 }, 1_000);
    await recordScan({}, 2_000);
    const { container } = renderHistory();

    const list = await screen.findByRole('list', { name: 'Past scans' });
    const [unsure, known] = within(list).getAllByRole('listitem');
    if (!unsure || !known) throw new Error('Expected two rows');
    expect(unsure).toHaveTextContent(/^Not sure/);
    expect(within(unsure).queryByRole('link')).not.toBeInTheDocument();
    const pothos = within(known).getByRole('link', {
      name: /Golden pothos Very likely match ·/,
    });
    expect(pothos).toHaveAttribute('href', '/plants/epipremnum-aureum');
    expect(screen.getByText('2 scans, newest first')).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('searches common and scientific names, and says when nothing matches', async () => {
    const user = userEvent.setup();
    await recordScan({ label: 'Epipremnum aureum', score: 0.93 });
    await recordScan({ label: 'Aloe vera', score: 0.6 });
    renderHistory();

    const search = await screen.findByRole('searchbox', { name: 'Search in Scan History' });
    await user.type(search, 'epiprem');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('1 scan matches “epiprem”');

    await user.clear(search);
    await user.type(search, 'cactus');
    expect(screen.queryByRole('list', { name: 'Past scans' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No scans match “cactus”.');
  });

  it('goes back to the camera', async () => {
    const user = userEvent.setup();
    renderHistory();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { name: 'Scan' })).toBeInTheDocument();
  });
});
