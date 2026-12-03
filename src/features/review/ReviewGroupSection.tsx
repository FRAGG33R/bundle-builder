import { useId } from 'react';
import type { ReviewGroup } from '../../domain/selectors';
import styles from './ReviewGroupSection.module.css';
import { PlanLineItem } from './PlanLineItem';
import { ProductLineItem } from './ProductLineItem';

interface ReviewGroupSectionProps {
  group: ReviewGroup;
  onLineRemoved: (name: string) => void;
}

export function ReviewGroupSection({ group, onLineRemoved }: ReviewGroupSectionProps) {
  const labelId = useId();
  return (
    <section className={styles.group} aria-labelledby={labelId}>
      <h3 id={labelId} className={styles.label}>
        {group.step.reviewLabel}
      </h3>
      <ul className={styles.lines}>
        {group.lines.map((line) =>
          line.kind === 'plan' ? (
            <PlanLineItem key={line.key} line={line} />
          ) : (
            <ProductLineItem key={line.key} line={line} onRemoved={onLineRemoved} />
          ),
        )}
      </ul>
    </section>
  );
}
