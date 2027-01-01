import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axeViolations } from '@/test/axe';
import { canShowPhone, outerWindow, phoneAddress, STAGE_QUERY } from './phoneFrame';
import navigationCss from './NavigationBar.module.css?raw';
import css from './PhoneStage.module.css?raw';
import { Stage } from './Stage';
import { clockText } from './clock';
import { StatusBar } from './StatusBar';
import { fitScale } from './usePhoneScale';
import { useOuterAddress } from './useOuterAddress';

/** A window size that matches the stage query, or not, and can change. */
function stubWindowSize(big: boolean) {
  const listeners = new Set<() => void>();
  const query = {
    matches: big,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  };
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => query),
  );
  return (next: boolean) =>
    act(() => {
      query.matches = next;
      listeners.forEach((listener) => listener());
    });
}

const app = <p>The app</p>;

describe('Stage', () => {
  beforeEach(() => window.history.replaceState(null, '', '/#/garden'));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the app as it is on a phone', () => {
    stubWindowSize(false);
    render(<Stage>{app}</Stage>);
    expect(screen.getByText('The app')).toBeInTheDocument();
    expect(screen.queryByTitle('Plant ID app')).not.toBeInTheDocument();
  });

  it('shows the same screen inside a phone on a bigger window', async () => {
    stubWindowSize(true);
    const { container } = render(<Stage>{app}</Stage>);
    const phone = screen.getByTitle('Plant ID app');
    expect(phone).toHaveAttribute('src', '/?phone#/garden');
    expect(phone).toHaveAttribute('allow', expect.stringContaining('camera'));
    expect(screen.queryByText('The app')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
    // The app inside has its own tests; jsdom doesn't load it here.
    phone.remove();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('adds the phone when the window grows, and keeps it when it shrinks', () => {
    const resize = stubWindowSize(false);
    render(<Stage>{app}</Stage>);
    resize(true);
    const phone = screen.getByTitle('Plant ID app');
    resize(false);
    expect(screen.getByTitle('Plant ID app')).toBe(phone);
  });

  it('shows the plain app when the address asks for it', () => {
    stubWindowSize(true);
    window.history.replaceState(null, '', '/?phone#/garden');
    render(<Stage>{app}</Stage>);
    expect(screen.getByText('The app')).toBeInTheDocument();
    expect(canShowPhone()).toBe(false);
  });

  it('draws the phone in CSS at the size the script looks for', () => {
    expect(css).toContain(`@media ${STAGE_QUERY}`);
    expect(navigationCss).toContain(`@media ${STAGE_QUERY}`);
  });
});

describe('fitScale', () => {
  const phone = { width: 415, height: 874 };

  it('shows the phone at full size when there is room', () => {
    expect(fitScale({ width: 1400, height: 1000 }, phone)).toBe(1);
  });

  it('scales the whole phone to a short or narrow window', () => {
    expect(fitScale({ width: 1400, height: 437 }, phone)).toBe(0.5);
    expect(fitScale({ width: 332, height: 1000 }, phone)).toBeCloseTo(0.8);
  });

  it('waits for the phone to be laid out', () => {
    expect(fitScale({ width: 1400, height: 700 }, { width: 0, height: 0 })).toBe(1);
  });
});

describe('inside the phone frame', () => {
  afterEach(() => vi.restoreAllMocks());

  it('has a status bar with the time and battery, hidden from screen readers', () => {
    const frame = document.createElement('iframe');
    frame.setAttribute('data-phone-frame', '');
    vi.spyOn(window, 'frameElement', 'get').mockReturnValue(frame);
    const { container } = render(<StatusBar />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(container).toHaveTextContent(clockText(new Date()));
    expect(container).toHaveTextContent('87');
  });

  it('has no status bar on a real phone', () => {
    const { container } = render(<StatusBar />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['en-US', '9:41'],
    ['tr-TR', '21:41'],
  ])('writes the time as a phone does (%s)', (locale, expected) => {
    expect(clockText(new Date(2026, 0, 9, 21, 41), locale)).toBe(expected);
  });

  it('has no outer window when it is not in our frame', () => {
    expect(outerWindow()).toBeNull();
  });

  it('keeps the address and title of the page around it up to date', () => {
    const frame = document.createElement('iframe');
    frame.setAttribute('data-phone-frame', '');
    vi.spyOn(window, 'frameElement', 'get').mockReturnValue(frame);
    const replaceState = vi.fn();
    const outer = {
      history: { replaceState },
      document: { title: '', documentElement: document.createElement('html') },
    };
    vi.spyOn(window, 'parent', 'get').mockReturnValue(
      outer as unknown as Window & typeof globalThis,
    );
    document.title = 'Search · Plant ID';

    function Screen() {
      useOuterAddress(true);
      return null;
    }
    render(
      <MemoryRouter initialEntries={['/search?q=fern']}>
        <Screen />
      </MemoryRouter>,
    );
    expect(replaceState).toHaveBeenCalledWith(null, '', '#/search?q=fern');
    expect(outer.document.title).toBe('Search · Plant ID');
    expect(outer.document.documentElement).toHaveAttribute('data-phone-camera');
  });

  it('opens the screen in the address', () => {
    expect(phoneAddress({ pathname: '/plant-id/', hash: '#/hub' })).toBe('/plant-id/?phone#/hub');
  });
});
