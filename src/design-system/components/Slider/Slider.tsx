import type { CSSProperties } from 'react';
import styles from './Slider.module.css';

export type SliderProps = {
  /** Spoken name ("Humidity"); the screen shows the question above it. */
  label: string;
  value: number;
  min: number;
  max: number;
  onValueChange: (value: number) => void;
  /** The value beside the track ("30%"). */
  display: string;
  /** The value in words for screen readers ("30 percent"). */
  valueText: string;
};

/**
 * Slider card from the Water calculator frames: a track, a white knob and the
 * value. A native range input, so arrow keys, Page Up/Down, Home and End work.
 */
export function Slider({ label, value, min, max, onValueChange, display, valueText }: SliderProps) {
  const filled = `${((value - min) / (max - min)) * 100}%`;
  return (
    <div className={styles.card}>
      <input
        type="range"
        className={styles.range}
        aria-label={label}
        aria-valuetext={valueText}
        min={min}
        max={max}
        value={value}
        onChange={(event) => onValueChange(event.target.valueAsNumber)}
        style={{ '--filled': filled } as CSSProperties}
      />
      <span className={styles.value} aria-hidden="true">
        {display}
      </span>
    </div>
  );
}
