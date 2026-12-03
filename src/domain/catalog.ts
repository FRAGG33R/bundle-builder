import { z } from 'zod';

/**
 * Catalog contract. The JSON (served by `server/`) is validated at the edge so the
 * rest of the app can trust its types. All money is integer cents to avoid float drift.
 */

const Cents = z.number().int().nonnegative();
const Id = z.string().min(1);

const StepIdSchema = z.enum(['cameras', 'plan', 'sensors', 'protection']);
export type StepId = z.infer<typeof StepIdSchema>;

const StepSchema = z.object({
  id: StepIdSchema,
  title: z.string(),
  icon: z.enum(['camera', 'plan', 'sensors', 'protection']),
  kind: z.enum(['products', 'plans']),
  reviewLabel: z.string(),
});

const VariantSchema = z.object({
  id: Id,
  label: z.string(),
  swatch: z.string(),
  /** Full-size image for this color. Falls back to the product image on cards. */
  image: z.string().optional(),
});

const ProductSchema = z.object({
  id: Id,
  stepId: StepIdSchema,
  name: z.string(),
  description: z.string(),
  learnMoreUrl: z.string(),
  image: z.object({ src: z.string(), alt: z.string() }),
  price: Cents,
  compareAtPrice: Cents.optional(),
  variants: z.array(VariantSchema).min(1).optional(),
  maxQuantity: z.number().int().positive().default(10),
  /** Bundle-required items (e.g. the hub) are fixed at this quantity. */
  lockedQuantity: z.number().int().positive().optional(),
});

const PlanSchema = z.object({
  id: Id,
  stepId: z.literal('plan'),
  brand: z.string(),
  tier: z.string(),
  description: z.string(),
  learnMoreUrl: z.string(),
  pricePerMonth: Cents,
  compareAtPricePerMonth: Cents.optional(),
});

const SystemLineSchema = z.object({
  productId: Id,
  variantId: Id.optional(),
  quantity: z.number().int().nonnegative(),
});

const CatalogSchema = z.object({
  version: z.literal(1),
  locale: z.string(),
  currency: z.string().length(3),
  steps: z.array(StepSchema).min(1),
  reviewOrder: z.array(StepIdSchema),
  products: z.array(ProductSchema),
  plans: z.array(PlanSchema),
  shipping: z.object({ label: z.string(), price: Cents, compareAtPrice: Cents.optional() }),
  financing: z.object({ termMonths: z.number().int().positive(), aprPercent: z.number().nonnegative() }),
  guarantee: z.object({ image: z.string(), alt: z.string(), title: z.string(), text: z.string() }),
  defaultSystem: z.object({ lines: z.array(SystemLineSchema), planId: Id.nullable() }),
});

export type Catalog = z.infer<typeof CatalogSchema>;
export type Step = Catalog['steps'][number];
export type Product = Catalog['products'][number];
export type Variant = NonNullable<Product['variants']>[number];
export type Plan = Catalog['plans'][number];

export type ProductId = Product['id'];
export type VariantId = Variant['id'];
export type PlanId = Plan['id'];

/** O(1) lookups used by every selector. Built once per catalog load. */
export interface CatalogIndex {
  readonly catalog: Catalog;
  readonly productsById: ReadonlyMap<ProductId, Product>;
  readonly plansById: ReadonlyMap<PlanId, Plan>;
  readonly productsByStep: ReadonlyMap<StepId, readonly Product[]>;
  readonly stepsById: ReadonlyMap<StepId, Step>;
}

export function parseCatalog(input: unknown): CatalogIndex {
  return indexCatalog(CatalogSchema.parse(input));
}

function indexCatalog(catalog: Catalog): CatalogIndex {
  const productsByStep = new Map<StepId, Product[]>();
  for (const product of catalog.products) {
    const list = productsByStep.get(product.stepId) ?? [];
    list.push(product);
    productsByStep.set(product.stepId, list);
  }
  return {
    catalog,
    productsById: new Map(catalog.products.map((p) => [p.id, p])),
    plansById: new Map(catalog.plans.map((p) => [p.id, p])),
    productsByStep,
    stepsById: new Map(catalog.steps.map((s) => [s.id, s])),
  };
}
