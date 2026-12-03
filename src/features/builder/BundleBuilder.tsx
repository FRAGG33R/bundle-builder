import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { flushSync } from 'react-dom';
import type { Step, StepId } from '../../domain/catalog';
import { scrollBehavior } from '../../lib/motion';
import { useCatalog } from '../../store/hooks';
import { BuilderStep } from './BuilderStep';
import styles from './BundleBuilder.module.css';
import { PlanCard } from './PlanCard';
import { ProductCard } from './ProductCard';
import { ProductGrid, ProductGridItem } from './ProductGrid';

export interface BundleBuilderHandle {
  /** Open a step and bring it into view (used by the review panel's empty state). */
  openStep: (stepId: StepId) => void;
}

interface BundleBuilderProps {
  ref?: Ref<BundleBuilderHandle>;
  /** Called by the last step's button to hand focus to the review panel. */
  onReviewRequested: () => void;
}

export function BundleBuilder({ ref, onReviewRequested }: BundleBuilderProps) {
  const index = useCatalog();
  const { steps } = index.catalog;
  const [openStepId, setOpenStepId] = useState<StepId | null>(steps[0]?.id ?? null);
  const sections = useRef(new Map<StepId, HTMLDivElement>());
  const triggers = useRef(new Map<StepId, HTMLButtonElement>());

  /** Header click: keep the clicked header under the pointer even though the step above collapses. */
  const toggle = (stepId: StepId) => {
    const trigger = triggers.current.get(stepId);
    const topBefore = trigger?.getBoundingClientRect().top;
    flushSync(() => setOpenStepId((current) => (current === stepId ? null : stepId)));
    if (trigger && topBefore !== undefined) {
      window.scrollBy({ top: trigger.getBoundingClientRect().top - topBefore });
    }
  };

  /** "Next" button: open the following step, bring it into view and move focus to its header. */
  const advance = (stepId: StepId) => {
    flushSync(() => setOpenStepId(stepId));
    triggers.current.get(stepId)?.focus({ preventScroll: true });
    sections.current.get(stepId)?.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
  };

  useImperativeHandle(ref, () => ({ openStep: advance }));

  return (
    <div className={styles.builder}>
      {steps.map((step, i) => {
        const nextStep = steps[i + 1];
        return (
          <BuilderStep
            key={step.id}
            step={step}
            position={i + 1}
            total={steps.length}
            isOpen={openStepId === step.id}
            onToggle={() => toggle(step.id)}
            nextLabel={nextStep ? `Next: ${nextStep.title}` : 'Next: Review your system'}
            onNext={() => (nextStep ? advance(nextStep.id) : onReviewRequested())}
            sectionRef={(node) => registerRef(sections.current, step.id, node)}
            triggerRef={(node) => registerRef(triggers.current, step.id, node)}
          >
            <StepContent step={step} />
          </BuilderStep>
        );
      })}
    </div>
  );
}

function StepContent({ step }: { step: Step }) {
  const index = useCatalog();
  if (step.kind === 'plans') {
    return (
      <ProductGrid>
        {index.catalog.plans.map((plan) => (
          <ProductGridItem key={plan.id}>
            <PlanCard plan={plan} />
          </ProductGridItem>
        ))}
      </ProductGrid>
    );
  }
  return (
    <ProductGrid>
      {(index.productsByStep.get(step.id) ?? []).map((product) => (
        <ProductGridItem key={product.id}>
          <ProductCard product={product} />
        </ProductGridItem>
      ))}
    </ProductGrid>
  );
}

function registerRef<T>(map: Map<StepId, T>, id: StepId, node: T | null) {
  if (node) map.set(id, node);
  else map.delete(id);
}
