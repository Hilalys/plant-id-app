import { useId, useState } from 'react';
import type { ChangeEvent, ComponentPropsWithRef } from 'react';
import { Icon } from '@/design-system/components/Icon';
import styles from './TextField.module.css';

export type TextFieldProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'onChange' | 'defaultValue' | 'children'
> & {
  /** Visible label above the field ("Email"), as in the account frames. */
  label: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onValueChange: (value: string) => void;
  /** Help under the field ("At least 8 characters"). */
  hint?: string | undefined;
  /** What's wrong, in words. Marks the field invalid and is read with it. */
  error?: string | undefined;
};

/**
 * Text_field from the account frames: label, field and, for passwords, an eye
 * button that shows or hides what was typed. Hint and error sit under the
 * field and are read with it (aria-describedby); an error also has an icon,
 * so it isn't told by the red color alone.
 */
export function TextField({
  label,
  type = 'text',
  value,
  onValueChange,
  hint,
  error,
  className,
  id,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={[styles.wrapper, className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={styles.field} data-invalid={error ? '' : undefined}>
        <input
          {...rest}
          id={inputId}
          type={isPassword && revealed ? 'text' : type}
          className={styles.input}
          value={value}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onValueChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.reveal}
            aria-label="Show password"
            aria-pressed={revealed}
            onClick={() => setRevealed((shown) => !shown)}
          >
            <Icon name={revealed ? 'eye' : 'eye-off'} />
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          <Icon name="warning" size="sm" />
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}
