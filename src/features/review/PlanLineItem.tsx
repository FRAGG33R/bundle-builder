import type { PlanLine } from '../../domain/selectors';
import { PlanBadgeIcon } from '../../components/icons/PlanBadgeIcon';
import { PlanName } from '../../components/ui/PlanName';
import { PriceStack } from '../../components/ui/PriceStack';
import styles from './LineItem.module.css';

export function PlanLineItem({ line: { plan } }: { line: PlanLine }) {
  return (
    <li className={styles.planLine}>
      <p className={styles.planName}>
        <PlanBadgeIcon className={styles.planBadge} />
        <PlanName brand={plan.brand} tier={plan.tier} />
      </p>
      <PriceStack variant="line" price={plan.pricePerMonth} compareAtPrice={plan.compareAtPricePerMonth} suffix="/mo" />
    </li>
  );
}
