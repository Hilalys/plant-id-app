import { useId } from 'react';
import { Icon } from '@/design-system/components/Icon';
import styles from './CodeField.module.css';

export type CodeFieldProps = {
  label: string;
  length: number;
  value: string;
  onValueChange: (value: string) => void;
  error?: string | undefined;
};

/**
 * The four code boxes from `Please check your email`. One real input sits
 * over the boxes, so typing, pasting, the phone's code suggestion
 * (one-time-code) and screen readers all work as with any text field; the
 * boxes only draw the digits.
 */
export function CodeField({ label, length, value, onValueChange, error }: CodeFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');
  const active = Math.min(value.length, length - 1);

  return (
    <div className={styles.wrapper}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.field} data-invalid={error ? '' : undefined}>
        <ol className={styles.boxes} aria-hidden="true">
          {digits.map((digit, i) => (
            <li key={i} className={styles.box} data-active={i === active ? '' : undefined}>
              {digit}
            </li>
          ))}
        </ol>
        <input
          id={id}
          className={styles.input}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          value={value}
          onChange={(event) =>
            onValueChange(event.target.value.replace(/\D/g, '').slice(0, length))
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          <Icon name="warning" size="sm" />
          {error}
        </p>
      )}
    </div>
  );
}
