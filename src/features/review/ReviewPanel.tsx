import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { scrollBehavior } from '../../lib/motion';
import { useReviewGroups, useTotals } from '../../store/hooks';
import { EmptyReview } from './EmptyReview';
import { OrderSummary } from './OrderSummary';
import styles from './ReviewPanel.module.css';
import { ReviewGroupSection } from './ReviewGroupSection';
import { ShippingLine } from './ShippingLine';

export interface ReviewPanelHandle {
  focus: () => void;
}

interface ReviewPanelProps {
  ref?: Ref<ReviewPanelHandle>;
  panelRef?: Ref<HTMLElement>;
  onStartBuilding: () => void;
}

export function ReviewPanel({ ref, panelRef, onStartBuilding }: ReviewPanelProps) {
  const groups = useReviewGroups();
  const { isEmpty } = useTotals();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [announcement, setAnnouncement] = useState('');

  useImperativeHandle(ref, () => ({
    focus: () => {
      titleRef.current?.focus({ preventScroll: true });
      titleRef.current?.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
    },
  }));

  /** A removed line takes its focused button with it — park focus on the panel title instead. */
  const handleLineRemoved = (name: string) => {
    setAnnouncement(`${name} removed from your system.`);
    titleRef.current?.focus({ preventScroll: true });
  };

  return (
    <aside ref={panelRef} id="review" className={styles.panel} aria-labelledby="review-title">
      <p className={styles.eyebrow} aria-hidden="true">
        Review
      </p>

      <div className={styles.inner}>
        <div className={styles.main}>
          <header className={styles.header}>
            <h2 id="review-title" ref={titleRef} className={styles.title} tabIndex={-1}>
              Your security system
            </h2>
            <p className={styles.intro}>
              Review your personalized protection system designed to keep what matters most safe.
            </p>
          </header>

          {isEmpty ? (
            <EmptyReview onStartBuilding={onStartBuilding} />
          ) : (
            <div className={styles.groups}>
              {groups.map((group) => (
                <ReviewGroupSection key={group.step.id} group={group} onLineRemoved={handleLineRemoved} />
              ))}
              <ShippingLine />
            </div>
          )}
        </div>

        <OrderSummary />
      </div>

      <p className="visually-hidden" role="status">
        {announcement}
      </p>
    </aside>
  );
}
