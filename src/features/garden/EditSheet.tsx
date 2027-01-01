import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, Ref } from 'react';
import { Button } from '@/design-system/components/Button';
import { Sheet } from '@/design-system/components/Sheet';
import styles from './EditSheet.module.css';

export const NAME_MAX_LENGTH = 40;

type EditSheetProps = {
  open: boolean;
  /** The name shown now: the nickname, or the common name. */
  name: string;
  nickname: string;
  commonName: string;
  onClose: () => void;
  onRename: (nickname: string) => void;
  onRemove: () => void;
};

/** `Garden_plant_new name`: the plant's own name in your Garden, and taking it out again. */
export function EditSheet({ open, onClose, name, ...form }: EditSheetProps) {
  const input = useRef<HTMLInputElement>(null);

  // The sheet was opened to type a name. This runs after the sheet has opened.
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  return (
    <Sheet open={open} onClose={onClose} title={`Edit ${name}`}>
      {open && <EditForm {...form} inputRef={input} />}
    </Sheet>
  );
}

type EditFormProps = {
  nickname: string;
  commonName: string;
  onRename: (nickname: string) => void;
  inputRef: Ref<HTMLInputElement>;
  onRemove: () => void;
};

function EditForm({ nickname, commonName, onRename, onRemove, inputRef }: EditFormProps) {
  const [value, setValue] = useState(nickname);
  const inputId = useId();
  const hintId = useId();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onRename(value);
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.field}>
        <label htmlFor={inputId} className={styles.label}>
          Name
        </label>
        <input
          ref={inputRef}
          id={inputId}
          className={styles.input}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="off"
          enterKeyHint="done"
          aria-describedby={hintId}
        />
        <p id={hintId} className={styles.hint}>
          Leave it empty to use &ldquo;{commonName}&rdquo;.
        </p>
      </div>
      <Button type="submit" fullWidth>
        Save
      </Button>
      <Button variant="danger" fullWidth icon="delete" onClick={onRemove}>
        Remove from Garden
      </Button>
    </form>
  );
}
