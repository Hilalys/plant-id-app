import { Toggle } from '@/design-system/components/Toggle';
import { formatAmount } from '@/lib/watering';
import type { WateringPlan } from '@/lib/watering';
import styles from './WaterCalculator.module.css';

type WaterResultProps = {
  plan: WateringPlan;
  milliliters: boolean;
  onMillilitersChange: (on: boolean) => void;
};

/** `Water_calculator 7`: how much, about how often, and what it depends on. */
export function WaterResult({ plan, milliliters, onMillilitersChange }: WaterResultProps) {
  return (
    <div className={styles.result}>
      <h3 className={styles.resultTitle}>
        Your plant needs <span className={styles.amount}>{formatAmount(plan.ml, milliliters)}</span>{' '}
        about every {plan.days} days
      </h3>
      <p className={styles.postscript}>
        P.S. Plant requirements depend on pot, soil, light, season and location.
      </p>
      <Toggle
        variant="end"
        label="Use Milliliter"
        checked={milliliters}
        onCheckedChange={onMillilitersChange}
        className={styles.resultToggle}
      />
    </div>
  );
}
