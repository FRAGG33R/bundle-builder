import { memo } from 'react';
import type { ProductLine } from '../../domain/selectors';
import { productDisplayName } from '../../domain/selectors';
import { PriceStack } from '../../components/ui/PriceStack';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { useSystemActions } from '../../store/hooks';
import styles from './LineItem.module.css';

interface ProductLineItemProps {
  line: ProductLine;
  onRemoved: (name: string) => void;
}

/** Same action as the card stepper — both read and write the one store, so they stay in sync. */
export const ProductLineItem = memo(function ProductLineItem({ line, onRemoved }: ProductLineItemProps) {
  const { setQuantity } = useSystemActions();
  const name = productDisplayName(line.product);
  const itemLabel = line.variant ? `${line.product.name}, ${line.variant.label}` : line.product.name;

  const handleChange = (quantity: number) => {
    setQuantity(line.product.id, line.variant?.id ?? null, quantity);
    if (quantity <= 0) onRemoved(itemLabel);
  };

  return (
    <li className={styles.line}>
      <span className={styles.thumb}>
        <img src={line.thumbnail} alt="" width={41} height={41} decoding="async" />
      </span>
      <p className={styles.name}>
        {name}
        {line.variantLabel ? <span className={styles.variant}>{line.variantLabel}</span> : null}
      </p>
      <QuantityStepper
        size="line"
        value={line.quantity}
        min={line.min}
        max={line.max}
        itemLabel={itemLabel}
        onChange={handleChange}
      />
      <PriceStack variant="line" price={line.price} compareAtPrice={line.compareAtPrice} />
    </li>
  );
});
