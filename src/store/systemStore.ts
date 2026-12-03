import { createStore } from 'zustand/vanilla';
import type { CatalogIndex, PlanId, ProductId, VariantId } from '../domain/catalog';
import {
  getBrowserStorage,
  loadSystem,
  saveSystem,
  serializeSystem,
  type KeyValueStorage,
} from '../domain/persistence';
import { createDefaultSystem, selectPlan, selectVariant, setQuantity, type SystemState } from '../domain/system';

/**
 * Thin, framework-agnostic store. All business rules live in `domain/`;
 * the store only wires transitions to state and tracks save status.
 */

export type SaveStatus = 'idle' | 'saved' | 'restored' | 'failed';

export interface SystemStoreState {
  readonly system: SystemState;
  readonly saveStatus: SaveStatus;
  /** Serialized system at the last save/restore — compared to detect unsaved changes. */
  readonly savedSnapshot: string | null;
  readonly actions: {
    setQuantity: (productId: ProductId, variantId: VariantId | null, quantity: number) => void;
    selectVariant: (productId: ProductId, variantId: VariantId) => void;
    selectPlan: (planId: PlanId | null) => void;
    save: () => void;
  };
}

export type SystemStore = ReturnType<typeof createSystemStore>;

interface Options {
  index: CatalogIndex;
  storage?: KeyValueStorage | null;
}

export function createSystemStore({ index, storage = getBrowserStorage() }: Options) {
  const restored = loadSystem(storage, index);
  const initial = restored ?? createDefaultSystem(index);

  return createStore<SystemStoreState>()((set, get) => {
    const update = (next: SystemState) => {
      if (next !== get().system) set({ system: next });
    };

    return {
      system: initial,
      saveStatus: restored ? 'restored' : 'idle',
      savedSnapshot: restored ? serializeSystem(restored) : null,
      actions: {
        setQuantity: (productId, variantId, quantity) =>
          update(setQuantity(index, get().system, productId, variantId, quantity)),
        selectVariant: (productId, variantId) => update(selectVariant(index, get().system, productId, variantId)),
        selectPlan: (planId) => update(selectPlan(index, get().system, planId)),
        save: () => {
          const { system } = get();
          const ok = saveSystem(storage, system);
          set(ok ? { saveStatus: 'saved', savedSnapshot: serializeSystem(system) } : { saveStatus: 'failed' });
        },
      },
    };
  });
}
