import 'fake-indexeddb/auto';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { addToGarden, recordScan, renameGardenEntry } from '@/lib/storage';
import { closeDatabase } from '@/lib/storage/database';
import { axeViolations } from '@/test/axe';
import { GardenPage } from './GardenPage';

function renderGarden(path = '/garden') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <GardenPage />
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

describe('GardenPage', () => {
  it('says the Garden is empty and offers one way to start', async () => {
    const { container } = renderGarden();
    expect(screen.getByRole('heading', { level: 1, name: 'Garden' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Your Garden is empty' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Scan a plant' })).toHaveAttribute('href', '/scan');
    expect(screen.getByText(/stays on this device/)).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('lists saved plants newest first, each linking to its page', async () => {
    await addToGarden('monstera-deliciosa', 1_000);
    const aloe = await addToGarden('aloe-vera', 2_000);
    await renameGardenEntry(aloe.id, 'Kitchen aloe');

    const { container } = renderGarden();
    const list = await screen.findByRole('list', { name: 'Your plants' });
    const rows = within(list).getAllByRole('link');
    expect(rows.map((row) => row.textContent)).toEqual([
      'Kitchen aloeAloe vera',
      'MonsteraMonstera deliciosa',
    ]);
    expect(rows[0]).toHaveAttribute('href', '/plants/aloe-vera');
    expect(screen.getByText('2 plants, newest first')).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('lists mushrooms with plants, each opening its own page', async () => {
    await addToGarden('aloe-vera', 1_000);
    await addToGarden('amanita-muscaria', 2_000, 'mushroom');

    renderGarden();
    const list = await screen.findByRole('list', { name: 'Your plants' });
    const rows = within(list).getAllByRole('link');
    expect(rows.map((row) => row.getAttribute('href'))).toEqual([
      '/mushrooms/amanita-muscaria',
      '/plants/aloe-vera',
    ]);
    expect(rows[0]).toHaveTextContent('Fly agaricAmanita muscaria');
    expect(screen.getByText('1 plant and 1 mushroom, newest first')).toBeInTheDocument();
  });

  it('updates when a plant is added while the Garden is open', async () => {
    renderGarden();
    await screen.findByRole('heading', { name: 'Your Garden is empty' });
    await addToGarden('epipremnum-aureum');
    expect(await screen.findByRole('link', { name: /Golden pothos/ })).toBeInTheDocument();
    expect(screen.getByText('1 plant, newest first')).toBeInTheDocument();
  });

  it('keeps each row to one link; renaming and removing are on the plant page', async () => {
    await addToGarden('aloe-vera');
    renderGarden();
    const list = await screen.findByRole('list', { name: 'Your plants' });
    expect(within(list).queryByRole('button')).not.toBeInTheDocument();
  });

  it('says sharing a Garden is a demo and offers the plant list instead', async () => {
    const user = userEvent.setup();
    const aloe = await addToGarden('aloe-vera', 1_000);
    await renameGardenEntry(aloe.id, 'Kitchen aloe');
    await addToGarden('monstera-deliciosa', 2_000);
    const { container } = renderGarden();
    await screen.findByRole('list', { name: 'Your plants' });

    await user.click(screen.getByRole('button', { name: /Share Access to Garden/ }));
    const sheet = screen.getByRole('dialog', { name: 'Share Access to Garden' });
    expect(within(sheet).getByText(/is a demo/)).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
    await user.click(within(sheet).getByRole('button', { name: 'Copy plant list' }));
    expect(await within(sheet).findByText('Plant list copied.')).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(
      'Plants in my Garden:\n• Monstera\n• Kitchen aloe',
    );
  });

  it('downloads the photos of the plants in the Garden when asked to', async () => {
    const user = userEvent.setup();
    const fetchPhoto = vi.fn().mockResolvedValue(new Response());
    vi.stubGlobal('fetch', fetchPhoto);
    await addToGarden('aloe-vera');
    renderGarden();
    const toggle = await screen.findByRole('switch', { name: 'Download all to library' });
    expect(fetchPhoto).not.toHaveBeenCalled();

    await user.click(toggle);
    expect(toggle).toBeChecked();
    expect(fetchPhoto).toHaveBeenCalledTimes(1);
    expect(fetchPhoto).toHaveBeenCalledWith(expect.stringMatching(/plants\/aloe-vera\.jpg$/));
    await user.click(toggle);
    vi.unstubAllGlobals();
  });

  it('has the All / Plants / Diagnoses / Library tabs from Figma, keeping the open one', async () => {
    const user = userEvent.setup();
    await addToGarden('aloe-vera', 1_000);
    renderGarden();
    await screen.findByRole('list', { name: 'Your plants' });
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'All',
      'Plants',
      'Diagnoses',
      'Library',
    ]);
    expect(screen.getByRole('region', { name: 'Care tools' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Add' })).toHaveAttribute('href', '/search');

    await user.click(screen.getByRole('tab', { name: 'Plants' }));
    expect(screen.getByRole('link', { name: /Find perfect plant for you!/ })).toHaveAttribute(
      'href',
      '/categories',
    );
    expect(screen.queryByRole('region', { name: 'Care tools' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Library' }));
    expect(screen.getByRole('link', { name: /Leaf problems/ })).toHaveAttribute(
      'href',
      '/diagnoses',
    );
  });

  it('searches the plants in the Garden', async () => {
    const user = userEvent.setup();
    await addToGarden('monstera-deliciosa', 1_000);
    await addToGarden('aloe-vera', 2_000);
    renderGarden();
    await screen.findByRole('list', { name: 'Your plants' });
    await user.type(screen.getByRole('searchbox', { name: 'Search in Garden' }), 'aloe');
    expect(
      within(screen.getByRole('list', { name: 'Your plants' })).getAllByRole('listitem'),
    ).toHaveLength(1);
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByText('No plants in your Garden match “aloezzz”.')).toHaveAttribute(
      'role',
      'status',
    );
  });

  it('lists leaf checks under Diagnoses, linking to the problem found', async () => {
    await recordScan({ label: 'Tomato___Early_blight', score: 0.7, subject: 'diagnosis' });
    await recordScan({ label: 'Epipremnum aureum', score: 0.9 });
    const { container } = renderGarden('/garden?tab=diagnoses');
    const checks = await screen.findByRole('list', { name: 'Your leaf checks' });
    const link = within(checks).getByRole('link', { name: /Tomato: Early blight/ });
    expect(link).toHaveAttribute('href', '/diagnoses/tomato-early-blight');
    expect(within(checks).getAllByRole('listitem')).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('offers Diagnose when there are no leaf checks yet', async () => {
    renderGarden('/garden?tab=diagnoses');
    expect(await screen.findByRole('heading', { name: 'No leaf checks yet' })).toBeInTheDocument();
  });
});
