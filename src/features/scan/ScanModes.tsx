import { useEffect, useRef } from 'react';
import { scanModes } from './scanModeList';
import type { ScanMode, ScanModeId } from './scanModeList';
import styles from './ScanModes.module.css';

export type ScanModesProps = {
  selected: ScanModeId;
  onSelect: (mode: ScanMode) => void;
  /** Called for modes that aren't available, so the screen can say so. */
  onUnavailable?: (mode: ScanMode) => void;
  modes?: readonly ScanMode[];
};

/**
 * The mode switch above the shutter. It scrolls sideways like a phone
 * camera's modes (Figma, Jakob's law), and the selected mode slides into
 * view. Unavailable modes stay focusable (aria-disabled, not disabled) with
 * a visible "Soon" tag, so everyone can find out why they don't work.
 */
export function ScanModes({
  selected,
  onSelect,
  onUnavailable,
  modes = scanModes,
}: ScanModesProps) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const button = selectedRef.current;
    // jsdom has no scrollIntoView; real browsers do.
    if (typeof button?.scrollIntoView === 'function') {
      button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
  }, [selected]);

  return (
    <div className={styles.modes} role="group" aria-label="Scan mode">
      {modes.map((mode) => (
        <button
          key={mode.id}
          ref={mode.id === selected ? selectedRef : undefined}
          type="button"
          className={styles.mode}
          aria-pressed={mode.id === selected}
          aria-disabled={!mode.available || undefined}
          onClick={() => (mode.available ? onSelect(mode) : onUnavailable?.(mode))}
        >
          {mode.label}
          {/* "Soon" is part of the name, so voice control users can say what they see (WCAG 2.5.3). */}
          {!mode.available && <span className={styles.soon}>Soon</span>}
        </button>
      ))}
    </div>
  );
}
