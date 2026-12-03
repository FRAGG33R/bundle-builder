import rawCatalog from '../../data/catalog.json';
import { parseCatalog } from '../domain/catalog';
import type { KeyValueStorage } from '../domain/persistence';

/** The real catalog, validated exactly as the app does it. */
export const catalogIndex = parseCatalog(rawCatalog);

export function createMemoryStorage(initial: Record<string, string> = {}): KeyValueStorage & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}
