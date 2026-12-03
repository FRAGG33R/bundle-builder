import { createContext } from 'react';
import type { CatalogIndex } from '../domain/catalog';
import type { SystemStore } from './systemStore';

export interface SystemContextValue {
  index: CatalogIndex;
  store: SystemStore;
}

export const SystemContext = createContext<SystemContextValue | null>(null);
