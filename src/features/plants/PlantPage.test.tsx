import 'fake-indexeddb/auto';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { InitialEntry } from 'react-router-dom';
import { FROM_GARDEN } from '@/features/garden/gardenItem';
import { addToGarden, listGarden } from '@/lib/storage';
import { closeDatabase } from '@/lib/storage/database';
import { axeViolations } from '@/test/axe';
import { PlantPage } from './PlantPage';

function renderPlant(id: string, entries: InitialEntry[] = ['/', `/plants/${id}`]) {
  return render(
    <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
      <Routes>
        <Route path="/" element={<h1>Home</h1>} />
        <Route path="/plants/:id" element={<PlantPage />} />
        <Route path="/garden" element={<h1>Garden</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

/** Aloe vera's page, opened from its row in the Garden. */
const renderFromGarden = () =>
  renderPlant('aloe-vera', ['/garden', { pathname: '/plants/aloe-vera', state: FROM_GARDEN }]);

beforeEach(async () => {
  await closeDatabase();
  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase('plant-id');
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
  });
});

describe('PlantPage', () => {
  it('shows the photo, names and the four chips from Figma', async () => {
    const { container } = renderPlant('monstera-deliciosa');

    expect(screen.getByRole('heading', { level: 1, name: 'Monstera' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Photo: Monstera' })).toHaveAttribute(
      'src',
      expect.stringMatching(/plants\/monstera-deliciosa\.jpg$/),
    );
    expect(screen.getByRole('link', { name: /^Photo: .+, (CC BY 4\.0|CC0)/ })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(screen.getAllByText('Monstera deliciosa')[0]).toBeVisible();

    const chips = within(screen.getByRole('list', { name: 'At a glance' })).getAllByRole(
      'listitem',
    );
    expect(chips.map((chip) => chip.textContent)).toEqual([
      'Easy to care',
      'Bright indirect light',
      'Moderate water',
      'Toxic to pets',
    ]);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('never calls a plant safe for pets: no known toxicity, with a vet note', () => {
    renderPlant('chlorophytum-comosum');
    expect(screen.getAllByText('No known toxicity to pets')).not.toHaveLength(0);
    expect(screen.queryByText(/\bsafe\b/i)).not.toBeInTheDocument();
    expect(screen.getByText(/call your vet/)).toBeInTheDocument();
    expect(screen.getByText(/A warning, not a guarantee/)).toBeInTheDocument();
  });

  it('shows toxicity on the first tab, with a label and what to do', () => {
    renderPlant('nerium-oleander');
    const safety = screen.getByRole('region', { name: 'Safety' });
    expect(within(safety).getByText('Highly toxic to pets')).toBeInTheDocument();
    expect(within(safety).getByText('Highly toxic to people')).toBeInTheDocument();
    expect(within(safety).getByText(/call a poison center or emergency services/)).toBeVisible();
  });

  it('sums up the care on the first tab', () => {
    renderPlant('strelitzia-reginae');
    const facts = screen.getByRole('region', { name: 'Quick facts' });
    expect(
      within(facts)
        .getAllByRole('term')
        .map((term) => term.textContent),
    ).toEqual(['Temperature', 'Sunlight', 'Water', 'Repotting', 'Fertilizing', 'Pests']);
    expect(within(facts).getByText('Water when the top few centimeters are dry')).toBeVisible();
    expect(screen.getByRole('region', { name: 'Did you know?' })).toBeVisible();
  });

  it('switches between Overview, Care and Details with the keyboard', async () => {
    const user = userEvent.setup();
    const { container } = renderPlant('epipremnum-aureum');

    const overview = screen.getByRole('tab', { name: 'Overview' });
    expect(overview).toHaveAttribute('aria-selected', 'true');

    overview.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Care' })).toHaveFocus();
    const care = screen.getByRole('tabpanel', { name: 'Care' });
    expect(within(care).getByText(/Drooping leaves mean it is thirsty/)).toBeVisible();
    expect(within(care).getByText('Medium light')).not.toBeVisible();
    await user.click(within(care).getByRole('heading', { name: 'Light & Temperature' }));
    expect(within(care).getByText('Medium light')).toBeVisible();
    expect(within(care).getByText('18–27 °C')).toBeVisible();
    expect(await axeViolations(container)).toEqual([]);
    screen.getByRole('tab', { name: 'Care' }).focus();

    await user.keyboard('{ArrowRight}');
    const details = screen.getByRole('tabpanel', { name: 'Details' });
    expect(within(details).getByText('Araceae')).toBeInTheDocument();
    expect(within(details).getByText('Trailing or climbing vine')).toBeInTheDocument();
    expect(within(details).getByText(/Devil's ivy/)).toBeInTheDocument();
  });

  it('goes back to where it came from, or Home when opened directly', async () => {
    const user = userEvent.setup();
    renderPlant('aloe-vera', ['/plants/aloe-vera']);
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument();
  });

  it('says so when there is no page for a plant', async () => {
    const { container } = renderPlant('not-a-plant');
    expect(screen.getByRole('heading', { level: 1, name: 'Plant not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to Home' })).toHaveAttribute('href', '/');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('adds the plant to the Garden once, then links to the Garden', async () => {
    const user = userEvent.setup();
    const { container } = renderPlant('aloe-vera');

    const add = await screen.findByRole('button', { name: 'Add to Garden' });
    await waitFor(() => expect(add).toBeEnabled());
    await user.click(add);

    expect(await screen.findByRole('link', { name: 'Go to Garden' })).toHaveFocus();
    expect(screen.getByText('Aloe vera added to your Garden.')).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Reminders' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add to Garden' })).not.toBeInTheDocument();
    expect((await listGarden()).map((entry) => entry.plantId)).toEqual(['aloe-vera']);
    expect(await axeViolations(container)).toEqual([]);

    await user.click(screen.getByRole('link', { name: 'Go to Garden' }));
    expect(screen.getByRole('heading', { name: 'Garden' })).toBeInTheDocument();
  });

  it('shows Edit and Reminders instead when you came from the Garden', async () => {
    await addToGarden('aloe-vera');
    const { container } = renderFromGarden();

    const actions = within(await screen.findByRole('list', { name: 'In your Garden' }));
    expect(actions.getByRole('link', { name: 'Reminders' })).toHaveAttribute(
      'href',
      '/reminders/new?plant=aloe-vera',
    );
    expect(actions.getByRole('button', { name: 'Edit' })).toBeVisible();
    expect(actions.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: 'Go to Garden' })).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('renames a plant that is in the Garden, and sets the name back', async () => {
    const user = userEvent.setup();
    await addToGarden('aloe-vera');
    const { container } = renderFromGarden();

    await user.click(await screen.findByRole('button', { name: 'Edit' }));
    const field = screen.getByRole('textbox', { name: 'Name' });
    expect(field).toHaveFocus();
    expect(field).toHaveAccessibleDescription('Leave it empty to use “Aloe vera”.');
    expect(await axeViolations(container)).toEqual([]);
    await user.type(field, 'Kitchen aloe{Enter}');

    expect(await screen.findByText('In your Garden as “Kitchen aloe”')).toBeVisible();
    expect(screen.getByText('Renamed to Kitchen aloe.')).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.clear(screen.getByRole('textbox', { name: 'Name' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Name set back to Aloe vera.')).toBeVisible();
    expect(screen.queryByText(/In your Garden as/)).not.toBeInTheDocument();
  });

  it('removes a plant from the Garden right away and can undo it', async () => {
    const user = userEvent.setup();
    const entry = await addToGarden('aloe-vera', 1_000);
    const { container } = renderFromGarden();

    await user.click(await screen.findByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Remove from Garden' }));
    const undo = await screen.findByRole('button', { name: 'Undo' });
    expect(undo).toHaveFocus();
    expect(screen.getByText('Aloe vera removed from your Garden.')).toBeVisible();
    expect(await screen.findByRole('button', { name: 'Add to Garden' })).toBeEnabled();
    expect(await listGarden()).toEqual([]);
    expect(await axeViolations(container)).toEqual([]);

    await user.click(undo);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Edit' })).toHaveFocus());
    expect(await listGarden()).toEqual([entry]);
  });
});
