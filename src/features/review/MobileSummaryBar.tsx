import { useEffect, useState, type RefObject } from 'react';
import { useFormatMoney, useTotals } from '../../store/hooks';
import styles from './MobileSummaryBar.module.css';

interface MobileSummaryBarProps {
  reviewPanelRef: RefObject<HTMLElement | null>;
  onReview: () => void;
}

/**
 * Phones only: the review panel sits below all four steps, so a slim bar keeps the
 * live total visible while shopping. It hides itself once the real panel is on screen.
 */
export function MobileSummaryBar({ reviewPanelRef, onReview }: MobileSummaryBarProps) {
  const { total, isEmpty } = useTotals();
  const formatMoney = useFormatMoney();
  const [panelVisible, setPanelVisible] = useState(false);

  useEffect(() => {
    const panel = reviewPanelRef.current;
    if (!panel) return;
    const observer = new IntersectionObserver(
      (entries) => setPanelVisible(entries.some((entry) => entry.isIntersecting)),
      {
        threshold: 0.05,
      },
    );
    observer.observe(panel);
    return () => observer.disconnect();
  }, [reviewPanelRef]);

  const hidden = panelVisible || isEmpty;

  return (
    <section className={styles.bar} data-hidden={hidden} inert={hidden} aria-label="Order total">
      <p className={styles.total}>
        <span className={styles.label}>Total</span>
        <strong className={styles.amount}>{formatMoney(total)}</strong>
      </p>
      <button type="button" className={styles.action} onClick={onReview}>
        Review my system
      </button>
    </section>
  );
}
