import { Suspense, useState } from 'react';
import { catalogResource } from '../api/catalogResource';
import { BuilderSkeleton } from './BuilderSkeleton';
import { CatalogErrorBoundary } from './CatalogErrorBoundary';
import { BundlePage } from './BundlePage';

export function App() {
  // Bumping the key remounts the boundary so a retry starts from a clean slate.
  const [attempt, setAttempt] = useState(0);
  const retry = () => {
    catalogResource.retry();
    setAttempt((n) => n + 1);
  };

  return (
    <CatalogErrorBoundary key={attempt} onRetry={retry}>
      <Suspense fallback={<BuilderSkeleton />}>
        <BundlePage catalogPromise={catalogResource.read()} />
      </Suspense>
    </CatalogErrorBoundary>
  );
}
