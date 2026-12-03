import { memo, useId } from 'react';
import type { Plan } from '../../domain/catalog';
import { PlanBadgeIcon } from '../../components/icons/PlanBadgeIcon';
import { PriceStack } from '../../components/ui/PriceStack';
import { PlanName } from '../../components/ui/PlanName';
import { useSystemActions, useSystemStore } from '../../store/hooks';
import styles from './Card.module.css';
import { LearnMoreLink } from './LearnMoreLink';
import planStyles from './PlanCard.module.css';

/** Plans are single-choice: selecting one replaces the other; pressing it again removes it. */
export const PlanCard = memo(function PlanCard({ plan }: { plan: Plan }) {
  const titleId = useId();
  const { selectPlan } = useSystemActions();
  const isSelected = useSystemStore((state) => state.system.planId === plan.id);
  const planName = `${plan.brand} ${plan.tier}`;

  return (
    <article className={styles.card} data-selected={isSelected} aria-labelledby={titleId}>
      <div className={`${styles.media} ${planStyles.media}`}>
        <PlanBadgeIcon className={planStyles.badge} />
      </div>

      <div className={styles.body}>
        <div className={styles.copy}>
          <h3 id={titleId} className={styles.title}>
            <PlanName brand={plan.brand} tier={plan.tier} />
          </h3>
          <p className={styles.description}>
            {plan.description} <LearnMoreLink href={plan.learnMoreUrl} itemName={planName} />
          </p>
        </div>

        <div className={styles.purchase}>
          <button
            type="button"
            className={planStyles.toggle}
            aria-pressed={isSelected}
            onClick={() => selectPlan(isSelected ? null : plan.id)}
          >
            {isSelected ? 'Selected' : 'Select plan'}
            <span className="visually-hidden">: {planName}</span>
          </button>
          <PriceStack
            variant="card"
            price={plan.pricePerMonth}
            compareAtPrice={plan.compareAtPricePerMonth}
            suffix="/mo"
          />
        </div>
      </div>
    </article>
  );
});
