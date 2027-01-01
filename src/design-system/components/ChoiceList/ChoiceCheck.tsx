import { Icon } from '@/design-system/components/Icon';
import styles from './ChoiceList.module.css';

export type ChoiceCheckProps = {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/** One card that is on or off ("I don't know"), looking like a ChoiceList card. A native checkbox. */
export function ChoiceCheck({ label, checked, onCheckedChange }: ChoiceCheckProps) {
  return (
    <label className={styles.choice}>
      <input
        type="checkbox"
        className={styles.radio}
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
      />
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
      </span>
      <Icon name="check" size="row" className={styles.check} />
    </label>
  );
}
