import { useState } from 'react';
import { ChoiceCheck } from '@/design-system/components/ChoiceList';
import { Slider } from '@/design-system/components/Slider';
import { Toggle } from '@/design-system/components/Toggle';
import type { Unit } from './measures';
import styles from './WaterCalculator.module.css';

type MeasureProps = {
  /** The slider's name. */
  label: string;
  /** Always in the first unit; null is "I don't know". */
  value: number | null;
  onChange: (value: number | null) => void;
  /** The unit the answer is kept in. */
  unit: Unit;
  /** Another unit to show it in, with the switch that turns the first one off. */
  other?: {
    unit: Unit;
    toggleLabel: string;
    active: boolean;
    onActiveChange: (on: boolean) => void;
  };
};

/** `Water_calculator 3–6`: a slider, "I don't know", and the unit switch. */
export function Measure({ label, value, onChange, unit, other }: MeasureProps) {
  const shown = other?.active ? other.unit : unit;
  // Where the knob rests while "I don't know" is on, and returns to after it.
  const [last, setLast] = useState(value ?? unit.min);
  const position = Math.min(shown.max, Math.max(shown.min, Math.round(shown.from(value ?? last))));

  return (
    <div className={styles.step}>
      <Slider
        label={label}
        min={shown.min}
        max={shown.max}
        value={position}
        display={value === null ? '–' : shown.display(position)}
        valueText={value === null ? 'Not set' : shown.words(position)}
        onValueChange={(next) => {
          setLast(shown.to(next));
          onChange(shown.to(next));
        }}
      />
      <ChoiceCheck
        label="I don’t know"
        checked={value === null}
        onCheckedChange={(unknown) => {
          if (value !== null) setLast(value);
          onChange(unknown ? null : last);
        }}
      />
      {other && (
        <Toggle
          variant="end"
          label={other.toggleLabel}
          checked={!other.active}
          onCheckedChange={(on) => other.onActiveChange(!on)}
        />
      )}
    </div>
  );
}
