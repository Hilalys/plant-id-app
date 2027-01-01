import { render, screen } from '@testing-library/react';
import { axeViolations } from '@/test/axe';
import { Card } from './Card';

describe('Card', () => {
  it('renders its content in a div by default', () => {
    const { container } = render(<Card>Daily tip</Card>);
    expect(container.firstElementChild?.tagName).toBe('DIV');
    expect(screen.getByText('Daily tip')).toBeInTheDocument();
  });

  it('can be a labelled section', () => {
    render(
      <Card as="section" aria-labelledby="tip">
        <h2 id="tip">Daily tip</h2>
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Daily tip' })).toBeInTheDocument();
  });

  it('drops the padding when asked', () => {
    const { container } = render(<Card padding="none">Photo</Card>);
    expect(container.firstElementChild?.className).not.toMatch(/padded/);
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <Card as="article" aria-label="Tip">
        <p>Water in the morning.</p>
      </Card>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
