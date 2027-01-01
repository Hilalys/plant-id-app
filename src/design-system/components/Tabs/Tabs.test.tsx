import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { Tabs } from './Tabs';

const items = [
  { id: 'overview', label: 'Overview', content: <p>Overview text</p> },
  { id: 'care', label: 'Care', content: <p>Care text</p> },
  { id: 'details', label: 'Details', content: <p>Details text</p> },
] as const;

function Controlled() {
  const [selected, setSelected] = useState('overview');
  return (
    <Tabs
      label="Plant information"
      items={items}
      selectedId={selected}
      onSelectedChange={setSelected}
    />
  );
}

describe('Tabs', () => {
  it('shows a named tab list with the selected tab and its panel', () => {
    render(<Controlled />);
    expect(screen.getByRole('tablist', { name: 'Plant information' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Overview', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('tabpanel', { name: 'Overview' })).toHaveTextContent('Overview text');
    expect(screen.queryByText('Care text')).not.toBeVisible();
  });

  it('switches panels on click', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole('tab', { name: 'Care' }));
    expect(screen.getByRole('tab', { name: 'Care', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('tabpanel', { name: 'Care' })).toHaveTextContent('Care text');
  });

  it('is one Tab stop; arrow keys, Home and End move and select', async () => {
    const user = userEvent.setup();
    render(<Controlled />);

    await user.tab();
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Care', selected: true })).toHaveFocus();

    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Details', selected: true })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Overview', selected: true })).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Details', selected: true })).toHaveFocus();

    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Overview', selected: true })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('tabpanel', { name: 'Overview' })).toHaveFocus();
  });

  it('falls back to the first tab if the selected id is unknown', () => {
    render(<Tabs label="Info" items={items} selectedId="missing" onSelectedChange={() => {}} />);
    expect(screen.getByRole('tab', { name: 'Overview', selected: true })).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(<Controlled />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
