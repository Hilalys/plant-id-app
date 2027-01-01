import { useId, useRef } from 'react';
import type { ChangeEvent, ComponentPropsWithRef, KeyboardEvent } from 'react';
import { Icon } from '@/design-system/components/Icon';
import styles from './SearchField.module.css';

export type SearchFieldProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'onChange' | 'defaultValue'
> & {
  /** Spoken name of the field ("Search plants"). Shown only to screen readers unless `showLabel`. */
  label: string;
  showLabel?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  /** Name of the clear button. */
  clearLabel?: string;
};

/**
 * Search_bar from Figma: a search icon, the text, and a clear button once
 * something is typed. Escape also clears. Wrap it in a <form role="search">
 * on a screen to get the search landmark and Enter-to-submit.
 */
export function SearchField({
  label,
  showLabel = false,
  value,
  onValueChange,
  clearLabel = 'Clear search',
  className,
  id,
  onKeyDown,
  ref,
  ...rest
}: SearchFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const innerRef = useRef<HTMLInputElement | null>(null);

  function setRefs(node: HTMLInputElement | null) {
    innerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }

  function clear() {
    onValueChange('');
    innerRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.key === 'Escape' && value !== '') {
      event.preventDefault();
      clear();
    }
  }

  return (
    <div className={[styles.wrapper, className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className={showLabel ? styles.label : 'visually-hidden'}>
        {label}
      </label>
      <div className={styles.field}>
        <Icon name="search" size="field" className={styles.searchIcon} />
        <input
          {...rest}
          ref={setRefs}
          id={inputId}
          type="search"
          className={styles.input}
          value={value}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onValueChange(event.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          enterKeyHint="search"
        />
        {value !== '' && (
          <button type="button" className={styles.clear} aria-label={clearLabel} onClick={clear}>
            <Icon name="close" size="sm" />
          </button>
        )}
      </div>
    </div>
  );
}
