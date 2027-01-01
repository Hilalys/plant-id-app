import 'fake-indexeddb/auto';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useSearchParams } from 'react-router-dom';
import { closeDatabase } from '@/lib/storage/database';
import { axeViolations } from '@/test/axe';
import { ResultPage } from './ResultPage';
import type { ScanOutcome } from './scanOutcome';
import { saveScan } from './scanStore';

const scan = (
  confident: boolean,
  scores: [string, number][],
  quality = { dark: false, blurry: false },
): ScanOutcome => ({
  photo: new Blob(['x'], { type: 'image/jpeg' }),
  confident,
  quality,
  predictions: scores.map(([label, score]) => ({ label, score })),
});

const sure = scan(true, [
  ['Monstera deliciosa', 0.93],
  ['Philodendron bipinnatifidum', 0.04],
]);
const close = scan(true, [
  ['Epipremnum aureum', 0.55],
  ['Philodendron hederaceum', 0.4],
  ['Scindapsus pictus', 0.03],
]);
const unsure = scan(false, [
  ['Pothos chinensis', 0.34],
  ['Epipremnum aureum', 0.11],
]);

function renderResult(outcome: ScanOutcome | undefined) {
  const state = outcome ? saveScan(outcome) : undefined;
  return render(
    <MemoryRouter initialEntries={['/scan', { pathname: '/scan/result', state }]}>
      <Routes>
        <Route path="/scan" element={<h1>Camera</h1>} />
        <Route path="/categories" element={<h1>Categories</h1>} />
        <Route path="/scan/result" element={<ResultPage />} />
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

describe('ResultPage', () => {
  it('shows a sure match with its confidence in words, and announces it', async () => {
    renderResult(sure);

    expect(screen.getByRole('heading', { level: 1, name: 'Scan Result' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Monstera' })).toBeInTheDocument();
    expect(screen.getByText('Monstera deliciosa')).toBeInTheDocument();
    expect(screen.getByText('Very likely match')).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
    expect(await screen.findByRole('img', { name: 'Your scan' })).toHaveAttribute(
      'src',
      expect.stringMatching(/^data:image\/jpeg/),
    );
    expect(await screen.findByText('Very likely match: Monstera.')).toBeInTheDocument();
  });

  it('describes a plant we know and shows a credited photo to compare with', () => {
    renderResult(sure);
    expect(screen.getByText(/big, glossy leaves that split/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Reference photo: Monstera' })).toHaveAttribute(
      'src',
      expect.stringMatching(/plants\/monstera-deliciosa\.jpg$/),
    );
    expect(screen.getByRole('link', { name: /^Photo: .+, (CC BY 4\.0|CC0)/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/www\.inaturalist\.org\/observations\//),
    );
    expect(screen.queryByText(/don’t have care notes/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See Details' })).toHaveAttribute(
      'href',
      '/plants/monstera-deliciosa',
    );
  });

  it('keeps the model’s name and says so when we have no care notes for a plant', () => {
    renderResult(
      scan(true, [
        ['Philodendron bipinnatifidum', 0.91],
        ['Monstera deliciosa', 0.05],
      ]),
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Philodendron bipinnatifidum' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/We don’t have care notes for this plant yet\./)).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Reference photo/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'See Details' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'See other matches' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add to Garden' })).toBeInTheDocument();
  });

  it('turns "Add to Garden" into "Go to Garden" once added', async () => {
    const user = userEvent.setup();
    renderResult(sure);
    const add = screen.getByRole('button', { name: 'Add to Garden' });
    await waitFor(() => expect(add).toBeEnabled());
    await user.click(add);

    const link = await screen.findByRole('link', { name: 'Go to Garden' });
    expect(link).toHaveAttribute('href', '/garden');
    expect(link).toHaveFocus();
    expect(add).not.toBeInTheDocument();
  });

  it('records "Is it true?" on the device only', async () => {
    const user = userEvent.setup();
    renderResult(sure);
    expect(screen.getByRole('group', { name: 'Is it true?' })).toBeInTheDocument();

    const yes = screen.getByRole('button', { name: "Yes, that's my plant" });
    await user.click(yes);
    expect(yes).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Your answer stays on this device/)).toBeInTheDocument();
  });

  it('"Not my plant" lists the other matches, and a pick opens its result', async () => {
    const user = userEvent.setup();
    renderResult(sure);

    await user.click(screen.getByRole('button', { name: 'No, not my plant' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Potential results' })).toHaveFocus();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);

    await user.click(screen.getByRole('link', { name: /Philodendron bipinnatifidum/ }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Philodendron bipinnatifidum' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Unlikely match')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Potential results' }),
    ).toBeInTheDocument();
  });

  it('lists close candidates instead of picking one', () => {
    renderResult(close);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Potential results' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Golden pothos.*Epipremnum aureum.*Possible match/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Philodendron hederaceum.*Less likely match/ }),
    ).toBeInTheDocument();
  });

  it('says it is not sure and never names an answer', async () => {
    const user = userEvent.setup();
    renderResult(unsure);

    expect(screen.getByRole('heading', { level: 1, name: 'Result' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: "We're not sure what this is" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Pothos chinensis, less likely',
      'Golden pothos (Epipremnum aureum), unlikely',
    ]);

    await user.click(screen.getByRole('button', { name: 'Explore Categories' }));
    expect(screen.getByRole('heading', { name: 'Categories' })).toBeInTheDocument();
  });

  it('says what to change when the photo looks dark or blurry', () => {
    const dark = scan(false, [['Pothos chinensis', 0.34]], { dark: true, blurry: false });
    const { unmount } = renderResult(dark);
    expect(screen.getByText(/Your photo looks dark/)).toBeInTheDocument();
    expect(screen.queryByText(/didn’t find a clear match/)).not.toBeInTheDocument();
    unmount();

    renderResult(scan(true, [['Ficus lyrata', 0.6]], { dark: false, blurry: true }));
    expect(screen.getByText(/Your photo looks blurry/)).toBeInTheDocument();
  });

  it('gives no photo advice next to a likely answer', () => {
    renderResult(scan(true, [['Ficus lyrata', 0.93]], { dark: true, blurry: false }));
    expect(screen.queryByText(/Your photo looks dark/)).not.toBeInTheDocument();
  });

  it('suggests a closer photo for a possible match, but not for a sure one', () => {
    const { unmount } = renderResult(scan(true, [['Ficus lyrata', 0.6]]));
    expect(screen.getByText(/closer photo of one leaf/)).toBeInTheDocument();
    unmount();

    renderResult(sure);
    expect(screen.queryByText(/closer photo of one leaf/)).not.toBeInTheDocument();
  });

  it('says when the answer combines several photos (Multiple mode)', () => {
    const { unmount } = renderResult({ ...sure, mode: 'multiple', photoCount: 3 });
    expect(screen.getByText('Based on 3 photos of the same plant')).toBeInTheDocument();
    unmount();
    renderResult(sure);
    expect(screen.queryByText(/Based on/)).not.toBeInTheDocument();
  });

  it('goes back to the camera for another scan', async () => {
    const user = userEvent.setup();
    renderResult(sure);
    await user.click(screen.getByRole('button', { name: 'Retake Photo' }));
    expect(screen.getByRole('heading', { name: 'Camera' })).toBeInTheDocument();
  });

  it('opens the camera when there is no scan to show', () => {
    renderResult(undefined);
    expect(screen.getByRole('heading', { name: 'Camera' })).toBeInTheDocument();
  });

  it.each([
    ['a sure match', sure],
    ['close candidates', close],
    ['no match', unsure],
  ])('has no detectable accessibility violations with %s', async (_, state) => {
    const { container } = renderResult(state);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('ResultPage, mushroom mode', () => {
  const mushroom = (confident: boolean, scores: [string, number][]): ScanOutcome => ({
    ...scan(confident, scores),
    mode: 'mushroom',
  });

  it('names a sure answer only as "Possible", with the warning and toxic look-alikes', async () => {
    const { container } = renderResult(
      mushroom(true, [
        ['Cantharellus cibarius (Golden Chanterelle)', 0.93],
        ["Omphalotus illudens (Jack O'Lantern Mushroom)", 0.05],
      ]),
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Scan Result' })).toBeInTheDocument();
    expect(
      screen.getByText(
        "Warning: Don't eat or touch mushrooms based on app ID. Some are highly toxic. Always consult an expert.",
      ),
    ).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Golden chanterelle' })).toBeVisible();
    const chips = within(screen.getByRole('list', { name: 'At a glance' })).getAllByRole(
      'listitem',
    );
    expect(chips.map((chip) => chip.textContent)).toEqual([
      'Possible match',
      'Summer – autumn',
      'Woodland',
    ]);
    expect(screen.queryByText(/likely/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
    expect(screen.getByText(/only about a third of the time/)).toBeVisible();

    expect(screen.getByText(/^Dangerous look-alikes:/).closest('p')).toHaveTextContent(
      "Dangerous look-alikes: Jack-o'-lantern (poisonous), Western jack-o'-lantern (poisonous).",
    );
    expect(screen.getByRole('link', { name: "Jack-o'-lantern" })).toHaveAttribute(
      'href',
      '/mushrooms/omphalotus-illudens',
    );
    // Figma's order: See Details is the main button, Retake Photo the outlined one.
    const buttons = screen.getAllByRole('link', { name: 'See Details' });
    expect(buttons).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'See Details' })).toHaveAttribute(
      'href',
      '/mushrooms/cantharellus-cibarius',
    );
    expect(
      await screen.findByText("Golden chanterelle. Possible match. Don't eat or touch it."),
    ).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('shows the danger of a poisonous answer on the photo and in the chips', () => {
    renderResult(mushroom(true, [['Amanita phalloides (Deathcap)', 0.9]]));
    // Badge on the photo, and the first chip after "Possible match".
    expect(screen.getAllByText('Deadly poisonous')).toHaveLength(2);
    expect(screen.getByText('Amatoxins')).toBeVisible();
    expect(screen.getByText(/^Often mixed up with:/)).toBeVisible();
  });

  it('names deadly mushrooms to know for an answer we have no notes on', () => {
    renderResult(mushroom(true, [['Trametes versicolor (turkey-tail)', 0.9]]));
    expect(screen.getByRole('heading', { level: 2, name: 'Turkey-tail' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Death cap' })).toHaveAttribute(
      'href',
      '/mushrooms/amanita-phalloides',
    );
    expect(screen.getByRole('link', { name: 'Funeral bell' })).toBeVisible();
    expect(screen.queryByText(/^(Deadly poisonous|Poisonous)$/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'See Details' })).not.toBeInTheDocument();
  });

  it('names nothing when the model is not sure, not even low guesses', async () => {
    const { container } = renderResult(
      mushroom(false, [
        ['Macrolepiota procera (Parasol)', 0.62],
        ['Amanita phalloides (Deathcap)', 0.2],
      ]),
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Result' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: "We're not sure what this is" }),
    ).toBeVisible();
    expect(screen.queryByText(/Parasol/)).not.toBeInTheDocument();
    expect(
      screen.getByText(
        "Warning: Don't eat or touch mushrooms based on app ID. Some are highly toxic. Always consult an expert.",
      ),
    ).toBeVisible();
    expect(screen.getByRole('region', { name: 'Deadly mushrooms to know' })).toBeVisible();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('records "No, not my mushroom" without naming anything else', async () => {
    renderResult(mushroom(true, [['Macrolepiota procera (Parasol)', 0.85]]));
    await userEvent.click(screen.getByRole('button', { name: 'No, not my mushroom' }));
    expect(screen.getByRole('button', { name: 'No, not my mushroom' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Then treat it as an unknown mushroom.')).toBeVisible();
  });

  it('goes back to the mushroom camera to retake', async () => {
    render(
      <MemoryRouter
        initialEntries={[
          '/scan',
          {
            pathname: '/scan/result',
            state: saveScan(mushroom(false, [['Macrolepiota procera (Parasol)', 0.4]])),
          },
        ]}
      >
        <Routes>
          <Route path="/scan" element={<CameraMode />} />
          <Route path="/scan/result" element={<ResultPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Retake Photo' }));
    expect(screen.getByRole('heading', { name: 'Camera mushroom' })).toBeInTheDocument();
  });
});

describe('ResultPage, diagnose mode', () => {
  const leaf = (scores: [string, number][]): ScanOutcome => ({
    ...scan(true, scores),
    mode: 'diagnose',
  });
  const sick = leaf([
    ['Tomato___Early_blight', 0.6],
    ['Tomato___Septoria_leaf_spot', 0.25],
    ['Tomato___healthy', 0.1],
    ['Tomato___Target_Spot', 0.05],
  ]);

  it('shows the plant and its health score bar, as in the frame, and announces it', async () => {
    renderResult(sick);
    expect(screen.getByRole('heading', { level: 1, name: 'Plant Diagnose' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Tomato' })).toBeInTheDocument();
    expect(screen.getByText('Solanum lycopersicum')).toBeVisible();
    expect(screen.getByText('Health score 10 (2 Problems)')).toBeVisible();
    expect(await screen.findByText('Tomato. Health score 10 (2 Problems).')).toBeInTheDocument();
  });

  it('lists issues with their severity in words, then solutions and the rating in tabs', async () => {
    const user = userEvent.setup();
    renderResult(sick);
    const issues = screen.getByRole('tabpanel', { name: 'Issues' });
    expect(within(issues).getByRole('heading', { level: 3, name: 'Early blight' })).toBeVisible();
    expect(within(issues).getAllByText(/Moderate/).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('tab', { name: 'Solutions' }));
    const solutions = screen.getByRole('tabpanel', { name: 'Solutions' });
    expect(
      within(solutions).getByRole('heading', { level: 3, name: 'Septoria leaf spot' }),
    ).toBeVisible();

    await user.click(screen.getByRole('tab', { name: 'Rating' }));
    expect(screen.getByRole('tabpanel', { name: 'Rating' })).toHaveTextContent(
      /houseplants aren’t among them/,
    );
  });

  it('says when no known problem shows', () => {
    renderResult(leaf([['Tomato___healthy', 0.95]]));
    expect(screen.getByText('Health score 100 (0 Problems)')).toBeVisible();
    expect(screen.getByText('No problems found among the ones this check knows.')).toBeVisible();
  });

  it('has one solid button that goes back to the Diagnose camera', async () => {
    render(
      <MemoryRouter initialEntries={['/scan', { pathname: '/scan/result', state: saveScan(sick) }]}>
        <Routes>
          <Route path="/scan" element={<CameraMode />} />
          <Route path="/scan/result" element={<ResultPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Retake Photo' }));
    expect(screen.getByRole('heading', { name: 'Camera diagnose' })).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderResult(sick);
    expect(await axeViolations(container)).toEqual([]);
  });
});

function CameraMode() {
  const [params] = useSearchParams();
  return <h1>Camera {params.get('mode')}</h1>;
}
