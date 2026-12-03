import { useFormatMoney } from '../../store/hooks';
import styles from './PriceStack.module.css';

interface PriceStackProps {
  price: number;
  compareAtPrice?: number | null;
  /** `card` = product card (sale price in red), `line` = review panel (accent price). */
  variant: 'card' | 'line';
  /** e.g. "/mo" for subscriptions. */
  suffix?: string;
}

/** Compare-at price stacked above the active price, right-aligned. Zero renders as "FREE". */
export function PriceStack({ price, compareAtPrice, variant, suffix = '' }: PriceStackProps) {
  const formatMoney = useFormatMoney();
  const hasCompare = compareAtPrice != null && compareAtPrice > price;
  return (
    <p className={styles.stack} data-variant={variant}>
      {hasCompare ? (
        <s className={styles.compare}>
          <span className="visually-hidden">Regular price </span>
          {formatMoney(compareAtPrice)}
          {suffix}
        </s>
      ) : null}
      <span className={styles.price}>
        {hasCompare ? <span className="visually-hidden">Sale price </span> : null}
        {price === 0 && hasCompare ? 'FREE' : `${formatMoney(price)}${suffix}`}
      </span>
    </p>
  );
}
