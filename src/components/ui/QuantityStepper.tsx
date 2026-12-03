import { MinusIcon, PlusIcon } from '../icons/ControlIcons';
import styles from './QuantityStepper.module.css';

interface QuantityStepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Used in accessible names, e.g. "Add one Wyze Cam v4, White". */
  itemLabel: string;
  /** `card` sits on product cards, `line` in the review panel. */
  size: 'card' | 'line';
}

export function QuantityStepper({ value, min, max, onChange, itemLabel, size }: QuantityStepperProps) {
  const locked = min === max;
  return (
    <div
      className={styles.stepper}
      data-size={size}
      role="group"
      aria-label={locked ? `${itemLabel} quantity, included with your system` : `${itemLabel} quantity`}
    >
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Remove one ${itemLabel}`}
      >
        <MinusIcon />
      </button>
      <output className={styles.value} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Add one ${itemLabel}`}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
