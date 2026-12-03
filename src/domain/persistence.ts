import { z } from 'zod';
import type { CatalogIndex } from './catalog';
import { sanitizeSystem, type SystemState } from './system';

/**
 * "Save my system for later" — explicit, versioned, client-side persistence.
 *
 * - Versioned key so a future schema change can migrate or ignore old saves.
 * - Only the shopper's configuration is stored (no prices, no UI state), so a
 *   restored system always shows current catalog prices.
 * - Every read is validated and sanitized; a corrupt or stale save can never crash the app.
 */

export const STORAGE_KEY = 'bundle-builder:saved-system:v1';

const SavedSystemSchema = z.object({
  version: z.literal(1),
  savedAt: z.string(),
  system: z.object({
    quantities: z.record(z.string(), z.number()),
    activeVariants: z.record(z.string(), z.string()),
    planId: z.string().nullable(),
  }),
});

/** The minimal surface we need — lets tests inject an in-memory store. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function getBrowserStorage(): KeyValueStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null; // Access can throw when storage is disabled.
  }
}

/** Stable string form of a system — used both for storage and for "unsaved changes" checks. */
export function serializeSystem(state: SystemState): string {
  const sortKeys = <T>(record: Readonly<Record<string, T>>) =>
    Object.fromEntries(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)));
  return JSON.stringify({
    quantities: sortKeys(state.quantities),
    activeVariants: sortKeys(state.activeVariants),
    planId: state.planId,
  });
}

export function saveSystem(storage: KeyValueStorage | null, state: SystemState, now = new Date()): boolean {
  if (!storage) return false;
  try {
    const payload = { version: 1, savedAt: now.toISOString(), system: JSON.parse(serializeSystem(state)) };
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false; // Quota exceeded, private mode, etc.
  }
}

export function loadSystem(storage: KeyValueStorage | null, index: CatalogIndex): SystemState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = SavedSystemSchema.safeParse(JSON.parse(raw));
    return parsed.success ? sanitizeSystem(index, parsed.data.system) : null;
  } catch {
    return null;
  }
}
