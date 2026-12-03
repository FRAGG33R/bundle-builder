import { discountPercent } from '../../domain/money';
import styles from './DiscountBadge.module.css';

interface DiscountBadgeProps {
  price: number;
  compareAtPrice?: number;
  className?: string;
}

/**
 * Derived from prices, so the badge can never disagree with what the shopper pays.
 * Free (included) items show their struck-through value instead of a "Save 100%" badge.
 */
export function DiscountBadge({ price, compareAtPrice, className }: DiscountBadgeProps) {
  const percent = discountPercent(price, compareAtPrice);
  
  if (percent === null || percent <= 0 || price === 0)
	return null;
  return <span className={[styles.badge, className].filter(Boolean).join(' ')}>Save {percent}%</span>;
}
