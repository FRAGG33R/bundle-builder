import type { CatalogIndex, PlanId, Product, ProductId, VariantId } from './catalog';

/**
 * The shopper's configured system — the only state that is persisted.
 *
 * Quantities are keyed per *line* (product + variant), which is what lets
 * "2 × Red" and "1 × Blue" of the same product live side by side.
 * `activeVariants` is separate: it only says which color a card's stepper edits.
 */
export interface SystemState {
  readonly quantities: Readonly<Record<LineKey, number>>;
  readonly activeVariants: Readonly<Record<ProductId, VariantId>>;
  readonly planId: PlanId | null;
}

export type LineKey = string;

const SEPARATOR = '/';

export function lineKey(productId: ProductId, variantId?: VariantId | null): LineKey {
  return variantId ? `${productId}${SEPARATOR}${variantId}` : productId;
}

export function parseLineKey(key: LineKey): { productId: ProductId; variantId: VariantId | null } {
  const at = key.indexOf(SEPARATOR);
  return at === -1
    ? { productId: key, variantId: null }
    : { productId: key.slice(0, at), variantId: key.slice(at + 1) };
}

export function getActiveVariantId(product: Product, state: SystemState): VariantId | null {
  if (!product.variants) return null;
  const chosen = state.activeVariants[product.id];
  return chosen && product.variants.some((v) => v.id === chosen) ? chosen : (product.variants[0]?.id ?? null);
}

export function getQuantity(state: SystemState, productId: ProductId, variantId: VariantId | null): number {
  return state.quantities[lineKey(productId, variantId)] ?? 0;
}

export function quantityBounds(product: Product): { min: number; max: number } {
  return product.lockedQuantity
    ? { min: product.lockedQuantity, max: product.lockedQuantity }
    : { min: 0, max: product.maxQuantity };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ------------------------------------------------------------------ */
/* Transitions — pure, return the same reference when nothing changes */
/* ------------------------------------------------------------------ */

export function setQuantity(
  index: CatalogIndex,
  state: SystemState,
  productId: ProductId,
  variantId: VariantId | null,
  quantity: number,
): SystemState {
  const product = index.productsById.get(productId);
  if (!product || !isValidVariant(product, variantId)) return state;

  const { min, max } = quantityBounds(product);
  const next = clamp(Math.trunc(quantity), min, max);
  const key = lineKey(productId, variantId);
  if ((state.quantities[key] ?? 0) === next) return state;

  const quantities = { ...state.quantities };
  if (next > 0) quantities[key] = next;
  else delete quantities[key];
  return { ...state, quantities };
}

export function selectVariant(
  index: CatalogIndex,
  state: SystemState,
  productId: ProductId,
  variantId: VariantId,
): SystemState {
  const product = index.productsById.get(productId);
  if (!product || !isValidVariant(product, variantId) || state.activeVariants[productId] === variantId) {
    return state;
  }
  return { ...state, activeVariants: { ...state.activeVariants, [productId]: variantId } };
}

export function selectPlan(index: CatalogIndex, state: SystemState, planId: PlanId | null): SystemState {
  if (planId !== null && !index.plansById.has(planId)) return state;
  return state.planId === planId ? state : { ...state, planId };
}

/* ------------------------------------------------------------------ */
/* Construction & sanitizing                                           */
/* ------------------------------------------------------------------ */

export function createDefaultSystem(index: CatalogIndex): SystemState {
  const { lines, planId } = index.catalog.defaultSystem;
  const quantities: Record<LineKey, number> = {};
  for (const line of lines) quantities[lineKey(line.productId, line.variantId)] = line.quantity;
  return sanitizeSystem(index, { quantities, activeVariants: {}, planId });
}

/**
 * Makes any state (default, restored from storage, or hand-edited) consistent with
 * the current catalog: unknown products/variants are dropped, quantities clamped,
 * and bundle-required items enforced. This is what keeps an old save from breaking
 * the UI after the catalog changes.
 */
export function sanitizeSystem(index: CatalogIndex, state: SystemState): SystemState {
  const quantities: Record<LineKey, number> = {};
  for (const [key, raw] of Object.entries(state.quantities)) {
    const { productId, variantId } = parseLineKey(key);
    const product = index.productsById.get(productId);
    if (!product || !isValidVariant(product, variantId) || !Number.isFinite(raw)) continue;
    const { min, max } = quantityBounds(product);
    const quantity = clamp(Math.trunc(raw), min, max);
    if (quantity > 0) quantities[key] = quantity;
  }

  for (const product of index.catalog.products) {
    if (!product.lockedQuantity) continue;
    quantities[lineKey(product.id, product.variants?.[0]?.id)] = product.lockedQuantity;
  }

  const activeVariants: Record<ProductId, VariantId> = {};
  for (const [productId, variantId] of Object.entries(state.activeVariants)) {
    const product = index.productsById.get(productId);
    if (product && isValidVariant(product, variantId)) activeVariants[productId] = variantId;
  }

  const planId = state.planId && index.plansById.has(state.planId) ? state.planId : null;
  return { quantities, activeVariants, planId };
}

function isValidVariant(product: Product, variantId: VariantId | null): boolean {
  if (!product.variants) return variantId === null;
  return variantId !== null && product.variants.some((v) => v.id === variantId);
}
