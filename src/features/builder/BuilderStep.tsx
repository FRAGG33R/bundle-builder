import { useId, type ReactNode, type Ref } from 'react';
import type { Step } from '../../domain/catalog';
import { CaretIcon } from '../../components/icons/ControlIcons';
import { StepIcon } from '../../components/icons/StepIcon';
import { useSelectedCount } from '../../store/hooks';
import styles from './BuilderStep.module.css';

interface BuilderStepProps {
  step: Step;
  position: number;
  total: number;
  isOpen: boolean;
  onToggle: () => void;
  nextLabel: string;
  onNext: () => void;
  sectionRef?: Ref<HTMLDivElement>;
  triggerRef?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

/** One accordion step: WAI-ARIA disclosure pattern (heading > button + controlled region). */
export function BuilderStep({
  step,
  position,
  total,
  isOpen,
  onToggle,
  nextLabel,
  onNext,
  sectionRef,
  triggerRef,
  children,
}: BuilderStepProps) {
  const headingId = useId();
  const panelId = useId();
  const selectedCount = useSelectedCount(step.id);

  return (
    <div ref={sectionRef} className={styles.step} data-open={isOpen}>
      <p className={styles.eyebrow}>
        Step {position} of {total}
      </p>

      <div className={styles.frame}>
        <h2 id={headingId} className={styles.heading}>
          <button
            ref={triggerRef}
            type="button"
            className={styles.trigger}
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={onToggle}
          >
            <StepIcon name={step.icon} className={styles.icon} />
            <span className={styles.title}>{step.title}</span>
            <span className={styles.status}>
              <span className={styles.count}>
                <span className="visually-hidden">, </span>
                {selectedCount} selected
              </span>
              <CaretIcon className={styles.caret} />
            </span>
          </button>
        </h2>

        <section id={panelId} className={styles.panel} aria-labelledby={headingId} inert={!isOpen}>
          <div className={styles.panelInner}>
            <div className={styles.content}>
              {children}
              <button type="button" className={styles.next} onClick={onNext}>
                {nextLabel}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
