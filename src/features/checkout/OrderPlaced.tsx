import { useEffect, useRef } from 'react';
import { CheckIcon } from '../../components/icons/ControlIcons';
import { useFormatMoney, useTotals } from '../../store/hooks';
import styles from './CheckoutDialog.module.css';

interface OrderPlacedProps {
  titleId: string;
  onDone: () => void;
}

export function OrderPlaced({ titleId, onDone }: OrderPlacedProps) {
  const { total } = useTotals();
  const formatMoney = useFormatMoney();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the heading so screen readers announce the new state first.
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className={styles.placed}>
      <span className={styles.checkBadge}>
        <CheckIcon className={styles.check} />
      </span>
      <h2 ref={headingRef} id={titleId} className={styles.title} tabIndex={-1}>
        Order placed
      </h2>
      <p className={styles.placedText}>
        Thanks! Your security system is all set. This is a prototype, so nothing was charged.
      </p>
      <p className={styles.placedTotal}>
        <span className={styles.placedTotalLabel}>Order total</span>
        <span className={styles.placedTotalValue}>{formatMoney(total)}</span>
      </p>
      <button type="button" className={styles.primary} onClick={onDone}>
        Done
      </button>
    </div>
  );
}
