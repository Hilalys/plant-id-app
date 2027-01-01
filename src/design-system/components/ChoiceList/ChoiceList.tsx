import { useId } from 'react';
import type { Ref } from 'react';
import { Icon } from '@/design-system/components/Icon';
import type { IconName } from '@/design-system/components/Icon';
import styles from './ChoiceList.module.css';

export type Choice<Value extends string> = {
  value: Value;
  label: string;
  /** A second line ("12–20 cm across"). */
  description?: string | undefined;
  /** Decorative photo; the label names the choice. */
  imageSrc?: string | undefined;
  /** Icon instead of a photo (Indoor, Outdoor). Decorative too. */
  icon?: IconName | undefined;
};

export type ChoiceListProps<Value extends string> = {
  /** The question, read as the group's name. */
  legend: string;
  choices: readonly Choice<Value>[];
  value: Value | undefined;
  onChange: (value: Value) => void;
  /** Shown under the question and tied to the group when set. */
  error?: string | undefined;
  /** Hide the legend visually when the screen already shows the question. */
  hideLegend?: boolean;
  /** The first radio, to move focus to after an error. */
  firstRef?: Ref<HTMLInputElement>;
};

/**
 * One-answer question as a list of cards (the Water calculator's `Option`
 * rows). Native radio buttons: arrow keys move between choices, and screen
 * readers announce "1 of 4". The chosen card is solid green with a check mark. The whole card is the tap target.
 */
export function ChoiceList<Value extends string>({
  legend,
  choices,
  value,
  onChange,
  error,
  hideLegend = false,
  firstRef,
}: ChoiceListProps<Value>) {
  const name = useId();
  const errorId = useId();
  return (
    <fieldset
      className={styles.group}
      aria-describedby={error ? errorId : undefined}
      aria-invalid={error ? true : undefined}
    >
      <legend className={hideLegend ? 'visually-hidden' : styles.legend}>{legend}</legend>
      {error && (
        <p id={errorId} className={styles.error}>
          <Icon name="warning" size="sm" />
          {error}
        </p>
      )}
      {choices.map((choice, index) => (
        <label key={choice.value} className={styles.choice}>
          <input
            ref={index === 0 ? firstRef : undefined}
            type="radio"
            name={name}
            value={choice.value}
            checked={value === choice.value}
            onChange={() => onChange(choice.value)}
            className={styles.radio}
          />
          {choice.imageSrc && (
            <img src={choice.imageSrc} alt="" className={styles.image} loading="lazy" />
          )}
          {choice.icon && <Icon name={choice.icon} size="lg" />}
          <span className={styles.text}>
            <span className={styles.label}>{choice.label}</span>
            {choice.description && <span className={styles.description}>{choice.description}</span>}
          </span>
          <Icon name="check" size="row" className={styles.check} />
        </label>
      ))}
    </fieldset>
  );
}
