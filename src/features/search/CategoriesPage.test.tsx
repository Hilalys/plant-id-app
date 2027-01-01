import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { categories } from '@/data/categories';
import { axeViolations } from '@/test/axe';
import { CategoriesPage } from './CategoriesPage';
import { CategoryPage } from './CategoryPage';

function renderAt(entry: string) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:id" element={<CategoryPage />} />
        <Route path="/plants/:id" element={<h1>Plant page</h1>} />
        <Route path="/mushrooms/:id" element={<h1>Mushroom page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Categories', () => {
  it("shows Figma's eleven categories, with Hilal's covers and counts", async () => {
    const { container } = renderAt('/categories');
    const tiles = within(screen.getByRole('list', { name: 'Categories' })).getAllByRole('link');
    expect(tiles).toHaveLength(categories.length);
    expect(screen.getByRole('link', { name: /^Ferns 20 plants$/ })).toHaveAttribute(
      'href',
      '/categories/ferns',
    );
    // The frame's first six, then the rest A to Z.
    expect(tiles.map((tile) => tile.textContent?.replace(/\d+.*$/, ''))).toEqual([
      'Diseases',
      'Mushrooms',
      'Groundcover',
      'Edible Plants',
      'Herbs',
      'Flowering Plants',
      'Cacti & Succulents',
      'Ferns',
      'Shrubs',
      'Trees',
      'Vegetables & Fruits',
    ]);
    expect(screen.getByRole('link', { name: 'Search for plants and more' })).toHaveAttribute(
      'href',
      '/search',
    );
    expect(screen.getByRole('link', { name: /^Diseases 26 leaf problems$/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Mushrooms \d+ mushrooms$/ })).toBeInTheDocument();
    for (const img of container.querySelectorAll('img')) {
      expect(img).toHaveAttribute('alt', '');
      expect(img.getAttribute('src')).toMatch(/images\/categories\/[a-z-]+\.webp$/);
    }
    expect(await axeViolations(container)).toEqual([]);
  });

  it('opens a category and its plants', async () => {
    const user = userEvent.setup();
    renderAt('/categories');
    await user.click(screen.getByRole('link', { name: /^Herbs/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Herbs' })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Herbs' });
    expect(within(list).getByRole('link', { name: /Sweet basil/ })).toHaveAttribute(
      'href',
      '/plants/ocimum-basilicum',
    );
  });

  it('lists a category A to Z, with its description', async () => {
    const { container } = renderAt('/categories/ferns');
    expect(screen.getByText(/Soft fronds .* 20 plants, A to Z\./)).toBeInTheDocument();
    const rows = within(screen.getByRole('list', { name: 'Ferns' })).getAllByRole('link');
    const expected = [
      'Bird’s nest fern',
      'Blue star fern',
      'Boston fern',
      'Button fern',
      'Common polypody',
      'Cretan brake fern',
      'Hart’s tongue fern',
      'Japanese bird’s nest fern',
      'Japanese holly fern',
      'Maidenhair fern',
      'Male fern',
      'Mother fern',
      'Narrow buckler fern',
      'Rabbit’s foot fern',
      'Silver lace fern',
      'Soft shield fern',
      'Soft tree fern',
      'Southern maidenhair fern',
      'Staghorn fern',
      'Tuberous sword fern',
    ];
    expect(rows).toHaveLength(expected.length);
    rows.forEach((row, i) => expect(row.textContent).toMatch(new RegExp(`^${expected[i]}`)));
    expect(await axeViolations(container)).toEqual([]);
  });

  it('warns on Edible Plants, Vegetables & Fruits and Mushrooms, and nowhere else', () => {
    for (const category of categories) {
      const { unmount } = renderAt(`/categories/${category.id}`);
      const warning = screen.queryByText('Never eat a plant or mushroom based on this app.');
      expect(Boolean(warning), category.id).toBe(category.eatWarning);
      expect(document.body.textContent, category.id).not.toMatch(
        /safe to eat|is edible|can be eaten/i,
      );
      unmount();
    }
  });

  it('lists mushrooms with their danger, linked to their pages', async () => {
    const { container } = renderAt('/categories/mushrooms');
    const list = screen.getByRole('list', { name: 'Mushrooms' });
    expect(
      within(list).getByRole('link', { name: /^Death cap .*Deadly poisonous$/i }),
    ).toHaveAttribute('href', '/mushrooms/amanita-phalloides');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('lists the leaf problems, each opening its page, with a way to Diagnose', async () => {
    const { container } = renderAt('/categories/diseases');
    const list = screen.getByRole('list', { name: 'Diseases' });
    expect(within(list).getByRole('link', { name: /Early blight on tomato/ })).toHaveAttribute(
      'href',
      '/diagnoses/tomato-early-blight',
    );
    expect(screen.getByRole('link', { name: 'Diagnose on the Scan screen' })).toHaveAttribute(
      'href',
      '/scan?mode=diagnose',
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('searches inside a category', async () => {
    const user = userEvent.setup();
    renderAt('/categories/ferns');
    await user.type(screen.getByRole('searchbox', { name: 'Search in Ferns' }), 'boston');
    expect(screen.getByRole('status')).toHaveTextContent('1 of 20 match “boston”.');
    const rows = within(screen.getByRole('list', { name: 'Ferns' })).getAllByRole('link');
    expect(rows.map((row) => row.textContent)).toEqual(['Boston fernNephrolepis exaltata']);
  });

  it('says when a category does not exist', () => {
    renderAt('/categories/palms');
    expect(screen.getByRole('heading', { name: 'Category not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See all categories' })).toBeInTheDocument();
  });
});
