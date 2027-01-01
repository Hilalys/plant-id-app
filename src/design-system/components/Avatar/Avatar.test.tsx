import { render } from '@testing-library/react';
import { axeViolations } from '@/test/axe';
import { Avatar } from './Avatar';
import { initialsOf } from './initials';

describe('Avatar', () => {
  it('shows initials from the first and last name', () => {
    expect(initialsOf('Ivy Moss')).toBe('IM');
    expect(initialsOf('  rosa  de la  Thornbury ')).toBe('RT');
    expect(initialsOf('Basil')).toBe('B');
    expect(initialsOf('')).toBe('');
  });

  it('is hidden from screen readers, since the name is written next to it', async () => {
    const { container } = render(
      <p>
        <Avatar name="Ivy Moss" size="lg" /> Ivy Moss
      </p>,
    );
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('IM');
    expect(await axeViolations(container)).toEqual([]);
  });
});
