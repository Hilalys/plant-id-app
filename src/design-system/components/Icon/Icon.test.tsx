import { render, screen } from '@testing-library/react';
import {
  buildIconData,
  drawnIcons,
  iconSources,
  loadStreamline,
} from '../../../../scripts/generate-icons.mjs';
import { axeViolations } from '@/test/axe';
import { Icon } from './Icon';
import { iconBodies } from './icons.generated';

describe('Icon', () => {
  it('is hidden from assistive tech when it has no label', () => {
    const { container } = render(<Icon name="leaf" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('is announced as an image with its label', () => {
    render(<Icon name="warning" label="Warning" />);
    expect(screen.getByRole('img', { name: 'Warning' })).toBeInTheDocument();
  });

  it('draws with the text color and the requested size', () => {
    const { container } = render(<Icon name="search" size="lg" />);
    const svg = container.querySelector('svg');
    expect(svg?.innerHTML).toContain('stroke="currentColor"');
    expect(svg?.getAttribute('class')).toMatch(/lg/);
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <p>
        <Icon name="warning" label="Warning" /> Toxic to pets <Icon name="pet" />
      </p>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('icons.generated.ts', () => {
  it('matches the Streamline package and the list in scripts/generate-icons.mjs', () => {
    expect(iconBodies).toEqual(buildIconData(loadStreamline()));
    expect(Object.keys(iconBodies).sort()).toEqual(
      Object.keys({ ...iconSources, ...drawnIcons }).sort(),
    );
  });

  it('uses one line style: strokes in the current color, filled at most for small dots', () => {
    for (const [name, body] of Object.entries(iconBodies)) {
      if (name.endsWith('-filled')) continue;
      expect(body).toContain('stroke="currentColor"');
      expect(body).not.toMatch(/fill="(?!none|currentColor)/);
    }
  });

  it('fills only the "-filled" state icons (liked, saved), in the current color', () => {
    const filled = Object.entries(iconBodies).filter(([name]) => name.endsWith('-filled'));
    expect(filled.map(([name]) => name)).toEqual(['bookmark-filled', 'heart-filled']);
    for (const [, body] of filled) {
      expect(body).toContain('fill="currentColor"');
      expect(body).not.toMatch(/(fill|stroke)="#/);
    }
  });
});
