import { use, useCallback, useMemo } from 'react';
import { useStore } from 'zustand';
import type { CatalogIndex, StepId } from '../domain/catalog';
import { formatMoney } from '../domain/money';
import { serializeSystem } from '../domain/persistence';
import { getReviewGroups, getSelectedCount, getTotals, type ReviewGroup, type Totals } from '../domain/selectors';
import { SystemContext, type SystemContextValue } from './context';
import type { SystemStoreState } from './systemStore';

function useSystemContext(): SystemContextValue {
  const context = use(SystemContext);
  if (!context) throw new Error('System hooks must be used inside <SystemProvider>.');
  return context;
}

export function useCatalog(): CatalogIndex {
  return useSystemContext().index;
}

/** Subscribe to a slice of store state. Components re-render only when their slice changes. */
export function useSystemStore<T>(selector: (state: SystemStoreState) => T): T {
  return useStore(useSystemContext().store, selector);
}

/** Actions are created once per store, so this never triggers a re-render. */
export function useSystemActions(): SystemStoreState['actions'] {
  return useSystemStore((state) => state.actions);
}

export function useReviewGroups(): ReviewGroup[] {
  const index = useCatalog();
  const system = useSystemStore((state) => state.system);
  return useMemo(() => getReviewGroups(index, system), [index, system]);
}

export function useTotals(): Totals {
  const index = useCatalog();
  const system = useSystemStore((state) => state.system);
  return useMemo(() => getTotals(index, system), [index, system]);
}

export function useHasUnsavedChanges(): boolean {
  return useSystemStore((state) => state.savedSnapshot !== serializeSystem(state.system));
}

export function useSelectedCount(stepId: StepId): number {
  const index = useCatalog();
  return useSystemStore((state) => getSelectedCount(index, state.system, stepId));
}

/** Money formatter bound to the catalog's locale and currency. */
export function useFormatMoney(): (cents: number) => string {
  const { locale, currency } = useCatalog().catalog;
  return useCallback((cents: number) => formatMoney(cents, locale, currency), [locale, currency]);
}
