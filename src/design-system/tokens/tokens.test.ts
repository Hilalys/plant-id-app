import { contrastRatio } from './contrast';
import { cameraScrim, color, contrastRequirements, palette } from './tokens';
import css from './tokens.css?raw';

/** "green700" → "--palette-green-700" */
function cssVarName(key: string): string {
  return `--palette-${key
    .replace(/([a-z])(\d)/g, '$1-$2')
    .replace(/([A-Z])/g, '-$1')
    .toLowerCase()}`;
}

describe('design tokens', () => {
  it.each(Object.entries(palette))('palette %s matches tokens.css', (key, hex) => {
    const match = new RegExp(`${cssVarName(key)}:\\s*(#[0-9a-f]{6})`, 'i').exec(css);
    expect(match?.[1]?.toLowerCase()).toBe(hex.toLowerCase());
  });

  it.each(contrastRequirements)('$use meets $min:1 ($fg on $bg)', ({ fg, bg, min }) => {
    expect(contrastRatio(color[fg], color[bg])).toBeGreaterThanOrEqual(min);
  });
});

/** `fg` at `alpha` over `bg`, as #RRGGBB. */
function blend(fg: string, bg: string, alpha: number): string {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [f, b] = [rgb(fg), rgb(bg)];
  return `#${f
    .map((value, i) => Math.round(value * alpha + (b[i] ?? 0) * (1 - alpha)))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

describe('camera scrim', () => {
  it('matches tokens.css', () => {
    const percent = Math.round(cameraScrim.alpha * 100);
    expect(css).toMatch(new RegExp(`--color-camera-scrim:\\s*rgb\\(30 32 33 / ${percent}%\\)`));
    expect(cameraScrim.color).toBe('#1E2021');
  });

  it('keeps camera labels at 4.5:1 even over a white photo', () => {
    const worstCase = blend(cameraScrim.color, '#FFFFFF', cameraScrim.alpha);
    expect(contrastRatio(color.onCamera, worstCase)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('contrastRatio', () => {
  it('returns 21 for black on white and 1 for identical colors', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    expect(contrastRatio('#2E7D32', '#2E7D32')).toBe(1);
  });

  it('rejects malformed colors', () => {
    expect(() => contrastRatio('green', '#FFFFFF')).toThrow(/#RRGGBB/);
  });
});
