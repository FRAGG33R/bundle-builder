import { parseCatalog, type CatalogIndex } from '../domain/catalog';

const CATALOG_ENDPOINT = '/api/catalog';

class CatalogLoadError extends Error {
  override name = 'CatalogLoadError';
}

async function fetchCatalog(signal?: AbortSignal): Promise<CatalogIndex> {
  const response = await fetch(CATALOG_ENDPOINT, { signal, headers: { Accept: 'application/json' } });
  if (!response.ok)
	throw new CatalogLoadError(`Catalog request failed with status ${response.status}.`);
  return parseCatalog(await response.json());
}

/**
 * A cached promise for React's `use()`: one request per app load, shared by
 * every component that suspends on it. `retry()` drops a failed request.
 */
let pending: Promise<CatalogIndex> | null = null;

export const catalogResource = {
  read(): Promise<CatalogIndex> {
    pending ??= fetchCatalog();
    return pending;
  },
  retry(): void {
    pending = null;
  },
};
