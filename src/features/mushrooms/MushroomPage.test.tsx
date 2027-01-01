import 'fake-indexeddb/auto';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { listGarden } from '@/lib/storage';
import { closeDatabase } from '@/lib/storage/database';
import { axeViolations } from '@/test/axe';
import { MushroomPage } from './MushroomPage';

const WARNING =
  "Warning: Don't eat or touch mushrooms based on app ID. Some are highly toxic. Always consult an expert.";

function renderMushroom(id: string, entries: string[] = ['/', `/mushrooms/${id}`]) {
  return render(
    <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
      <Routes>
        <Route path="/" element={<h1>Home</h1>} />
        <Route path="/mushrooms/:id" element={<MushroomPage />} />
        <Route path="/garden" element={<h1>Garden</h1>} />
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

describe('MushroomPage', () => {
  it('follows the Figma frame: warning, badged photo, names and chips', async () => {
    const { container } = renderMushroom('clitocybe-dealbata');

    expect(screen.getByRole('heading', { level: 1, name: 'Ivory funnel' })).toBeInTheDocument();
    expect(screen.getByText(WARNING)).toBeVisible();
    expect(screen.getByRole('img', { name: 'Photo: Ivory funnel' })).toHaveAttribute(
      'src',
      expect.stringMatching(/mushrooms\/clitocybe-dealbata\.jpg$/),
    );
    expect(screen.getByRole('link', { name: /^Photo: .+, (CC BY 4\.0|CC0)/ })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(screen.getByText('Clitocybe dealbata')).toBeVisible();

    const chips = within(screen.getByRole('list', { name: 'At a glance' })).getAllByRole(
      'listitem',
    );
    expect(chips.map((chip) => chip.textContent)).toEqual([
      'Poisonous',
      'Summer – autumn',
      'Muscarine',
      'Grassy areas',
      'Fast symptoms',
    ]);
    // The badge on the photo says it too, in words.
    expect(screen.getAllByText('Poisonous')).toHaveLength(2);
    expect(screen.getByRole('tab', { name: 'Overview', selected: true })).toBeVisible();
    expect(screen.getByText(/small white to ivory cap/)).toBeVisible();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('lists the look-alikes on Identification, dangerous first, each linking to its page', async () => {
    renderMushroom('agaricus-campestris');
    await userEvent.click(screen.getByRole('tab', { name: 'Identification' }));

    const section = screen.getByRole('region', { name: 'Dangerous look-alikes' });
    const links = within(section).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/mushrooms/amanita-phalloides',
      '/mushrooms/amanita-bisporigera',
      '/mushrooms/agaricus-xanthodermus',
      '/mushrooms/chlorophyllum-molybdites',
    ]);
    expect(links[0]).toHaveTextContent(/Death cap.*Deadly poisonous/);
  });

  it('explains the danger, toxin and timing on Toxicity, with what to do', async () => {
    renderMushroom('amanita-phalloides');
    await userEvent.click(screen.getByRole('tab', { name: 'Toxicity' }));

    expect(screen.getByText(/A small piece can kill/)).toBeVisible();
    expect(screen.getByText('Amatoxins.')).toBeVisible();
    expect(screen.getByText(/can take 6 to 24 hours/)).toBeVisible();
    expect(screen.getByText(/call poison control or emergency services/)).toBeVisible();
  });

  it('has no badge for a mushroom not on the poison lists, and never says safe', async () => {
    renderMushroom('cantharellus-cibarius');

    expect(screen.queryByText(/^(Deadly poisonous|Poisonous)$/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Toxicity' }));
    expect(screen.getByText(/That doesn't make it safe/)).toBeVisible();
    expect(screen.queryByText(/\bedible\b|safe to eat/i)).not.toBeInTheDocument();
  });

  it('adds the mushroom to the Garden, marked as a mushroom', async () => {
    renderMushroom('amanita-muscaria');
    const add = await screen.findByRole('button', { name: 'Add to Garden' });
    // The button stays disabled until the Garden has loaded from IndexedDB.
    await waitFor(() => expect(add).toBeEnabled());
    await userEvent.click(add);

    expect(await screen.findByRole('link', { name: 'Go to Garden' })).toHaveFocus();
    expect(screen.queryByRole('link', { name: 'Reminders' })).not.toBeInTheDocument();
    await waitFor(async () =>
      expect((await listGarden()).map((entry) => [entry.plantId, entry.kind])).toEqual([
        ['amanita-muscaria', 'mushroom'],
      ]),
    );
  });

  it('says so when the mushroom does not exist, and Back still works', async () => {
    renderMushroom('nope');
    expect(screen.getByRole('heading', { level: 1, name: 'Mushroom not found' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument();
  });
});
