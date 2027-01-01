import 'fake-indexeddb/auto';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { addReminder, addToGarden, listReminders } from '@/lib/storage';
import { closeDatabase } from '@/lib/storage/database';
import { axeViolations } from '@/test/axe';
import { DueReminders } from './DueReminders';
import { NewReminderPage } from './NewReminderPage';
import { RemindersPage } from './RemindersPage';

function renderAt(entry: string) {
  return render(
    <MemoryRouter initialEntries={['/', entry]} initialIndex={1}>
      <Routes>
        <Route path="/" element={<DueReminders />} />
        <Route path="/reminders" element={<RemindersPage />} />
        <Route path="/reminders/new" element={<NewReminderPage />} />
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

const HOUR = 60 * 60 * 1000;

describe('Set reminder', () => {
  it('asks for the plant and what to do, then saves', async () => {
    const user = userEvent.setup();
    await addToGarden('epipremnum-aureum');
    const { container } = renderAt('/reminders/new');
    expect(screen.getByRole('heading', { level: 1, name: 'Set Reminder' })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);

    const set = () => user.click(screen.getByRole('button', { name: 'Set Reminder' }));
    const done = () => user.click(screen.getByRole('button', { name: 'Done' }));

    await set();
    const plantRow = screen.getByRole('button', { name: 'Plant Select' });
    expect(plantRow).toHaveFocus();
    expect(plantRow).toHaveAccessibleDescription('Choose a plant.');
    await user.click(plantRow);
    await user.click(await screen.findByRole('radio', { name: /Golden pothos/ }));
    expect(await axeViolations(container)).toEqual([]);
    await done();
    expect(screen.getByRole('button', { name: 'Plant: Golden pothos Edit' })).toBeVisible();

    await set();
    const taskRow = screen.getByRole('button', { name: 'Remind me About Select' });
    expect(taskRow).toHaveFocus();
    await user.click(taskRow);
    await user.click(screen.getByRole('radio', { name: 'Water' }));
    await done();

    expect(screen.getByRole('button', { name: /^Time: 9:00\sAM Edit$/ })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Repeat Every: Every week Edit' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'How often' }), 'Every 2 weeks');
    await done();
    await set();

    expect(await screen.findByRole('heading', { level: 1, name: 'Reminders' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Reminder saved.');
    const [saved] = await listReminders();
    expect(saved).toMatchObject({
      plantId: 'epipremnum-aureum',
      task: 'water',
      everyDays: 14,
      time: '09:00',
    });
  });
});

describe('Reminders', () => {
  it('says when there are none and offers a new one', async () => {
    const { container } = renderAt('/reminders');
    expect(await screen.findByRole('heading', { name: 'No reminders yet' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'New reminder' })).toHaveAttribute(
      'href',
      '/reminders/new',
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('marks due reminders, moves them on when done, and offers a calendar file', async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn(() => 'blob:ics');
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = vi.fn();
    await addReminder({
      plantId: 'aloe-vera',
      task: 'water',
      everyDays: 14,
      time: '09:00',
      nextDue: Date.now() - HOUR,
    });
    await addReminder({
      plantId: 'nephrolepis-exaltata',
      task: 'mist',
      everyDays: 2,
      time: '08:00',
      nextDue: Date.now() + 48 * HOUR,
    });
    const { container } = renderAt('/reminders');

    const due = await screen.findByRole('article', { name: 'Water Aloe vera' });
    expect(within(due).getByText('Due now')).toBeInTheDocument();
    expect(
      within(screen.getByRole('article', { name: 'Mist Boston fern' })).getByText(/^Next:/),
    ).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);

    await user.click(within(due).getByRole('button', { name: 'Add to calendar' }));
    expect(createObjectURL).toHaveBeenCalledOnce();

    await user.click(within(due).getByRole('button', { name: 'Done' }));
    expect(await screen.findByText(/^Done\. Next time:/)).toBeInTheDocument();
    expect(screen.queryByText('Due now')).not.toBeInTheDocument();
  });

  it('deletes with undo', async () => {
    const user = userEvent.setup();
    await addReminder({
      plantId: 'aloe-vera',
      task: 'water',
      everyDays: 14,
      time: '09:00',
      nextDue: Date.now() + HOUR,
    });
    renderAt('/reminders');
    await user.click(
      await screen.findByRole('button', { name: 'Delete reminder: Water Aloe vera' }),
    );
    const undo = await screen.findByRole('button', { name: 'Undo' });
    expect(undo).toHaveFocus();
    await user.click(undo);
    expect(await screen.findByRole('article', { name: 'Water Aloe vera' })).toBeInTheDocument();
  });

  it('shows due reminders on Home', async () => {
    await addReminder({
      plantId: 'aloe-vera',
      task: 'water',
      everyDays: 14,
      time: '09:00',
      nextDue: Date.now() - HOUR,
    });
    render(
      <MemoryRouter>
        <DueReminders />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('link', { name: /1 reminder due Water Aloe vera/ }),
    ).toHaveAttribute('href', '/reminders');
  });
});
