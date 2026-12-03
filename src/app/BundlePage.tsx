import { use, useRef } from 'react';
import type { CatalogIndex } from '../domain/catalog';
import { BundleBuilder, type BundleBuilderHandle } from '../features/builder/BundleBuilder';
import { MobileSummaryBar } from '../features/review/MobileSummaryBar';
import { ReviewPanel, type ReviewPanelHandle } from '../features/review/ReviewPanel';
import { SystemProvider } from '../store/SystemProvider';
import styles from './BundlePage.module.css';

export function BundlePage({ catalogPromise }: { catalogPromise: Promise<CatalogIndex> }) {
  const index = use(catalogPromise);
  const builderRef = useRef<BundleBuilderHandle>(null);
  const reviewRef = useRef<ReviewPanelHandle>(null);
  const reviewPanelRef = useRef<HTMLElement>(null);
  const firstStepId = index.catalog.steps[0]?.id;

  return (
    <SystemProvider index={index}>
      <a className={styles.skipLink} href="#review">
        Skip to your system review
      </a>
      <main className={styles.page}>
        <h1 className={styles.pageTitle}>Let’s get started!</h1>
        <div className={styles.layout}>
          <BundleBuilder ref={builderRef} onReviewRequested={() => reviewRef.current?.focus()} />
          <ReviewPanel
            ref={reviewRef}
            panelRef={reviewPanelRef}
            onStartBuilding={() => firstStepId && builderRef.current?.openStep(firstStepId)}
          />
        </div>
      </main>
      <MobileSummaryBar reviewPanelRef={reviewPanelRef} onReview={() => reviewRef.current?.focus()} />
    </SystemProvider>
  );
}
