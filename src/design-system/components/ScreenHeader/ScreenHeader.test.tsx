import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { IconButton } from '@/design-system/components/IconButton';
import { ScreenHeader } from './ScreenHeader';

describe('ScreenHeader', () => {
  it('shows the title as the page heading, focusable by script', () => {
    render(<ScreenHeader title="Jasmine" headingId="page-title" />);
    const heading = screen.getByRole('heading', { level: 1, name: 'Jasmine' });
    expect(heading).toHaveAttribute('id', 'page-title');
    heading.focus();
    expect(heading).toHaveFocus();
  });

  it('has no back button unless asked', () => {
    render(<ScreenHeader title="Garden" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('goes back', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<ScreenHeader title="Search" onBack={onBack} />);
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <ScreenHeader
        title="Scan Result"
        onBack={() => {}}
        action={<IconButton icon="history" label="Scan history" />}
      />,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
