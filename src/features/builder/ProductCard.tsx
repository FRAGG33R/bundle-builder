import { memo, useId } from 'react';
import type { Product } from '../../domain/catalog';
import { productDisplayName, productQuantity } from '../../domain/selectors';
import { getActiveVariantId, getQuantity, quantityBounds } from '../../domain/system';
import { DiscountBadge } from '../../components/ui/DiscountBadge';
import { PriceStack } from '../../components/ui/PriceStack';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { useSystemActions, useSystemStore } from '../../store/hooks';
import styles from './Card.module.css';
import { LearnMoreLink } from './LearnMoreLink';
import { VariantPicker } from './VariantPicker';

/**
 * The card's stepper is bound to the *active* variant. Switching color changes which
 * line the stepper edits — it never touches the quantities of other colors.
 */
export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const titleId = useId();
  const { setQuantity, selectVariant } = useSystemActions();

  // Each selector returns a primitive, so a card only re-renders when its own data changes.
  const activeVariantId = useSystemStore((state) => getActiveVariantId(product, state.system));
  const quantity = useSystemStore((state) => getQuantity(state.system, product.id, activeVariantId));
  const isSelected = useSystemStore((state) => productQuantity(product, state.system) > 0);

  const activeVariant = product.variants?.find((variant) => variant.id === activeVariantId) ?? null;
  const name = productDisplayName(product);
  const { min, max } = quantityBounds(product);

  return (
    <article className={styles.card} data-selected={isSelected} aria-labelledby={titleId}>
      <div className={styles.media}>
        <img
          className={styles.image}
          src={activeVariant?.image ?? product.image.src}
          alt={product.image.alt}
          width={101}
          height={101}
          loading="lazy"
          decoding="async"
        />
        <DiscountBadge className={styles.badge} price={product.price} compareAtPrice={product.compareAtPrice} />
      </div>

      <div className={styles.body}>
        <div className={styles.copy}>
          <h3 id={titleId} className={styles.title}>
            {name}
          </h3>
          <p className={styles.description}>
            {product.description} <LearnMoreLink href={product.learnMoreUrl} itemName={product.name} />
          </p>
        </div>

        {product.variants && activeVariantId ? (
          <VariantPicker
            productId={product.id}
            productName={product.name}
            variants={product.variants}
            activeVariantId={activeVariantId}
            onSelect={(variantId) => selectVariant(product.id, variantId)}
          />
        ) : null}

        <div className={styles.purchase}>
          <QuantityStepper
            size="card"
            value={quantity}
            min={min}
            max={max}
            itemLabel={activeVariant ? `${product.name}, ${activeVariant.label}` : product.name}
            onChange={(next) => setQuantity(product.id, activeVariantId, next)}
          />
          <PriceStack variant="card" price={product.price} compareAtPrice={product.compareAtPrice} />
        </div>
      </div>
    </article>
  );
});
