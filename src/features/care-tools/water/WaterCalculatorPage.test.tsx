import 'fake-indexeddb/auto';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { plants } from '@/data/plants';
import { SWIPE_CLOSE_DISTANCE } from '@/design-system/components/Sheet/Sheet';
import { addToGarden } from '@/lib/storage';
import { closeDatabase } from '@/lib/storage/database';
import { axeViolations } from '@/test/axe';
import { WaterCalculatorPage } from './WaterCalculatorPage';

function renderCalculator() {
  return render(
    <MemoryRouter initialEntries={['/plants/aloe-vera', '/tools/water']} initialIndex={1}>
      <Routes>
        <Route path="/plants/:id" element={<h1>Plant page</h1>} />
        <Route path="/tools/water" element={<WaterCalculatorPage />} />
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

const sheet = () => screen.getByRole('dialog');

const next = () => screen.getByRole('button', { name: 'Next' });

describe('WaterCalculatorPage', () => {
  it('opens on "Select Plant" with the Garden plants first and every other plant after', async () => {
    await addToGarden('epipremnum-aureum');
    const { container } = renderCalculator();
    expect(screen.getByRole('dialog', { name: 'Select Plant' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getAllByRole('radio')[0]).toHaveAccessibleName('Golden pothos'),
    );
    expect(screen.getAllByRole('radio')).toHaveLength(plants.length);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('finds a plant by name', async () => {
    const user = userEvent.setup();
    renderCalculator();
    const search = screen.getByRole('searchbox', { name: 'Find a plant' });
    await user.type(search, 'basil');
    expect(screen.getByRole('radio', { name: 'Sweet basil' })).toBeInTheDocument();
    await user.type(search, 'xyz');
    expect(screen.getByText(/Nothing came up for “basilxyz”/)).toBeInTheDocument();
  });

  it('asks for a plant and a place before moving on', async () => {
    const user = userEvent.setup();
    renderCalculator();
    await user.click(next());
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Choose one to continue.');
    expect(screen.getAllByRole('radio')[0]).toHaveFocus();
    await user.click(screen.getByRole('radio', { name: 'Aloe vera' }));
    await user.click(next());

    expect(
      screen.getByRole('heading', { name: 'Choose where your plant is located' }),
    ).toHaveFocus();
    await user.click(next());
    expect(screen.getByRole('radio', { name: 'Indoor' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('radio', { name: 'Aloe vera' })).toBeChecked();
  });

  it('goes through the frames to the result, in the units you choose', async () => {
    const user = userEvent.setup();
    const { container } = renderCalculator();
    await user.click(screen.getByRole('radio', { name: 'Golden pothos' }));
    await user.click(next());
    await user.click(screen.getByRole('radio', { name: 'Indoor' }));
    await user.click(next());

    expect(
      screen.getByRole('dialog', { name: 'Indicate humidity level around the plant' }),
    ).toBeInTheDocument();
    const humidity = screen.getByRole('slider', { name: 'Humidity' });
    fireEvent.change(humidity, { target: { value: '30' } });
    expect(screen.getByText('30%')).toBeVisible();
    await user.click(screen.getByRole('checkbox', { name: 'I don’t know' }));
    expect(humidity).toHaveAttribute('aria-valuetext', 'Not set');
    await user.click(screen.getByRole('checkbox', { name: 'I don’t know' }));
    expect(humidity).toHaveAttribute('aria-valuetext', '30 percent');
    expect(await axeViolations(container)).toEqual([]);
    await user.click(next());

    const temperature = screen.getByRole('slider', { name: 'Temperature' });
    expect(temperature).toHaveAttribute('aria-valuetext', '20 degrees Celsius');
    await user.click(screen.getByRole('switch', { name: 'Use Celsius' }));
    expect(temperature).toHaveAttribute('aria-valuetext', '68 degrees Fahrenheit');
    await user.click(next());

    const pot = screen.getByRole('slider', { name: 'Pot diameter' });
    expect(pot).toHaveAttribute('aria-valuetext', '12 centimeters');
    await user.click(screen.getByRole('switch', { name: 'Use Meter' }));
    fireEvent.change(pot, { target: { value: '10' } });
    expect(screen.getByText('10in')).toBeVisible();
    await user.click(next());

    expect(screen.getByRole('dialog', { name: 'Your watering guide' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /^Your plant needs \d+mL about every \d+ days$/ }),
    ).toBeInTheDocument();
    expect(screen.getByText(/^P\.S\. Plant requirements depend on pot/)).toBeInTheDocument();
    expect(
      sheet().querySelector('img[src$="images/care-tools/water-calculator-result.webp"]'),
    ).toHaveAttribute('alt', '');
    expect(await axeViolations(container)).toEqual([]);
    await user.click(screen.getByRole('switch', { name: 'Use Milliliter' }));
    expect(screen.getByText(/^[\d.]+ fl oz$/)).toBeVisible();

    await user.click(screen.getByText('Close', { selector: 'button *' }));
    expect(screen.getByRole('heading', { name: 'Plant page' })).toBeInTheDocument();
  });

  it('closes with the close button and goes back', async () => {
    const user = userEvent.setup();
    renderCalculator();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.getByRole('heading', { name: 'Plant page' })).toBeInTheDocument();
  });

  it('closes when the sheet is pulled down far enough', () => {
    renderCalculator();
    const grabber = sheet().querySelector('[class*="dragArea"]');
    if (!grabber) throw new Error('No drag area');
    fireEvent.pointerDown(grabber, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(grabber, { clientY: 100 + SWIPE_CLOSE_DISTANCE / 2, pointerId: 1 });
    fireEvent.pointerUp(grabber, { pointerId: 1 });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.pointerDown(grabber, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(grabber, { clientY: 100 + SWIPE_CLOSE_DISTANCE + 10, pointerId: 1 });
    fireEvent.pointerUp(grabber, { pointerId: 1 });
    expect(screen.getByRole('heading', { name: 'Plant page' })).toBeInTheDocument();
  });
});
