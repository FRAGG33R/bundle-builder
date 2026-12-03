import type { CatalogIndex, Plan, Product, Step, StepId, Variant } from './catalog';
import { monthlyPayment } from './money';
import { getQuantity, lineKey, quantityBounds, type LineKey, type SystemState } from './system';

/* Derived data only — nothing here is stored. Components read these via the store. */

export function productDisplayName(product: Product): string {
  return product.lockedQuantity ? `${product.name} (Required)` : product.name;
}

/** "N selected" = distinct products chosen in a step (colors of one product count once). */
export function getSelectedCount(index: CatalogIndex, state: SystemState, stepId: StepId): number {
  if (index.stepsById.get(stepId)?.kind === 'plans') return state.planId ? 1 : 0;
  const products = index.productsByStep.get(stepId) ?? [];
  return products.filter((product) => productQuantity(product, state) > 0).length;
}

export function productQuantity(product: Product, state: SystemState): number {
  if (!product.variants) return getQuantity(state, product.id, null);
  return product.variants.reduce((sum, variant) => sum + getQuantity(state, product.id, variant.id), 0);
}

export interface ProductLine {
  readonly kind: 'product';
  readonly key: LineKey;
  readonly product: Product;
  readonly variant: Variant | null;
  /** Only set when the same product appears in more than one color, so lines stay distinguishable. */
  readonly variantLabel: string | null;
  readonly thumbnail: string;
  readonly quantity: number;
  readonly min: number;
  readonly max: number;
  readonly locked: boolean;
  readonly price: number;
  readonly compareAtPrice: number | null;
}

export interface PlanLine {
  readonly kind: 'plan';
  readonly key: LineKey;
  readonly plan: Plan;
}

export type ReviewLine = ProductLine | PlanLine;

export interface ReviewGroup {
  readonly step: Step;
  readonly lines: readonly ReviewLine[];
}

export function getReviewGroups(index: CatalogIndex, state: SystemState): ReviewGroup[] {
  const groups: ReviewGroup[] = [];
  for (const stepId of index.catalog.reviewOrder) {
    const step = index.stepsById.get(stepId);
    if (!step) continue;
    const lines = step.kind === 'plans' ? planLines(index, state) : productLines(index, state, stepId);
    if (lines.length > 0) groups.push({ step, lines });
  }
  return groups;
}

function planLines(index: CatalogIndex, state: SystemState): PlanLine[] {
  const plan = state.planId ? index.plansById.get(state.planId) : undefined;
  return plan ? [{ kind: 'plan', key: `plan:${plan.id}`, plan }] : [];
}

function productLines(index: CatalogIndex, state: SystemState, stepId: StepId): ProductLine[] {
  const lines: ProductLine[] = [];
  for (const product of index.productsByStep.get(stepId) ?? []) {
    const { min, max } = quantityBounds(product);
    const variants: (Variant | null)[] = product.variants ?? [null];
    const chosen = variants.filter((variant) => getQuantity(state, product.id, variant?.id ?? null) > 0);

    for (const variant of chosen) {
      const quantity = getQuantity(state, product.id, variant?.id ?? null);
      lines.push({
        kind: 'product',
        key: lineKey(product.id, variant?.id),
        product,
        variant,
        variantLabel: chosen.length > 1 && variant ? variant.label : null,
        thumbnail: variant?.image ?? variant?.swatch ?? product.image.src,
        quantity,
        min,
        max,
        locked: product.lockedQuantity !== undefined,
        price: product.price * quantity,
        compareAtPrice: product.compareAtPrice ? product.compareAtPrice * quantity : null,
      });
    }
  }
  return lines;
}

export interface Totals {
  /** Products only (after discounts). */
  readonly itemsTotal: number;
  /** Number of physical units, e.g. 2 cameras + 1 hub = 3. */
  readonly itemCount: number;
  /** First month of the plan, charged today. */
  readonly planTotal: number;
  readonly shippingTotal: number;
  /** Due today: items + first month of the plan + shipping. */
  readonly total: number;
  /** Pre-discount value of items + plan (the struck-through total). */
  readonly compareAtTotal: number;
  readonly savings: number;
  readonly monthlyPayment: number;
  /** True when nothing the shopper chose is in the system (required items alone don't count). */
  readonly isEmpty: boolean;
}

const EMPTY_TOTALS: Totals = {
  itemsTotal: 0,
  itemCount: 0,
  planTotal: 0,
  shippingTotal: 0,
  total: 0,
  compareAtTotal: 0,
  savings: 0,
  monthlyPayment: 0,
  isEmpty: true,
};

export function getTotals(index: CatalogIndex, state: SystemState): Totals {
  const { shipping, financing } = index.catalog;
  let itemsTotal = 0;
  let itemCount = 0;
  let planTotal = 0;
  let compareAtTotal = 0;
  let hasChosenItems = false;

  for (const group of getReviewGroups(index, state)) {
    for (const line of group.lines) {
      if (line.kind === 'plan') {
        planTotal += line.plan.pricePerMonth;
        compareAtTotal += line.plan.compareAtPricePerMonth ?? line.plan.pricePerMonth;
        hasChosenItems = true;
      } else {
        itemsTotal += line.price;
        itemCount += line.quantity;
        compareAtTotal += line.compareAtPrice ?? line.price;
        hasChosenItems ||= !line.locked;
      }
    }
  }

  // Required items alone aren't a purchase — show an empty, zero-total system.
  if (!hasChosenItems) return EMPTY_TOTALS;

  const total = itemsTotal + planTotal + shipping.price;
  return {
    itemsTotal,
    itemCount,
    planTotal,
    shippingTotal: shipping.price,
    total,
    compareAtTotal,
    savings: Math.max(0, compareAtTotal - itemsTotal - planTotal),
    monthlyPayment: monthlyPayment(total, financing.aprPercent, financing.termMonths),
    isEmpty: false,
  };
}
