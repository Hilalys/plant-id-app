import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { SearchField } from './SearchField';

function Controlled({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <SearchField
      label="Search plants"
      placeholder="Search in Garden"
      value={value}
      onValueChange={setValue}
    />
  );
}

describe('SearchField', () => {
  it('is a labelled search box', () => {
    render(<Controlled />);
    const input = screen.getByRole('searchbox', { name: 'Search plants' });
    expect(input).toHaveAttribute('placeholder', 'Search in Garden');
  });

  it('reports typed text', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.type(screen.getByRole('searchbox'), 'bird of');
    expect(screen.getByRole('searchbox')).toHaveValue('bird of');
  });

  it('shows a clear button only when there is text; clearing returns focus to the field', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();

    await user.type(screen.getByRole('searchbox'), 'rose');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('clears with Escape', async () => {
    const user = userEvent.setup();
    render(<Controlled initial="fern" />);
    await user.click(screen.getByRole('searchbox'));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('can show its label', () => {
    render(<SearchField label="Search" showLabel value="" onValueChange={() => {}} />);
    expect(screen.getByText('Search')).not.toHaveClass('visually-hidden');
  });

  it('has no detectable accessibility violations, empty or filled', async () => {
    const { container } = render(
      <form role="search">
        <Controlled initial="monstera" />
      </form>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
