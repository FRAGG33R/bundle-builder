import { useMemo, useState, type ReactNode } from 'react';
import type { CatalogIndex } from '../domain/catalog';
import { SystemContext } from './context';
import { createSystemStore, type SystemStore } from './systemStore';

interface SystemProviderProps {
  index: CatalogIndex;
  /** Injectable for tests. Defaults to a store backed by localStorage. */
  store?: SystemStore;
  children: ReactNode;
}

export function SystemProvider({ index, store: injected, children }: SystemProviderProps) {
  const [store] = useState(() => injected ?? createSystemStore({ index }));
  const value = useMemo(() => ({ index, store }), [index, store]);
  return <SystemContext value={value}>{children}</SystemContext>;
}
