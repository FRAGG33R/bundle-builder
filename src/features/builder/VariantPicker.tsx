import type { Variant, VariantId } from '../../domain/catalog';
import styles from './VariantPicker.module.css';

interface VariantPickerProps {
  productId: string;
  productName: string;
  variants: readonly Variant[];
  activeVariantId: VariantId;
  onSelect: (variantId: VariantId) => void;
}

/** Color chips as a native radio group: arrow keys, labels and form semantics for free. */
export function VariantPicker({ productId, productName, variants, activeVariantId, onSelect }: VariantPickerProps) {
  return (
    <fieldset className={styles.picker}>
      <legend className="visually-hidden">{productName} color</legend>
      {variants.map((variant) => {
        const checked = variant.id === activeVariantId;
        return (
          <label key={variant.id} className={styles.chip} data-checked={checked}>
            <input
              className="visually-hidden"
              type="radio"
              name={`variant-${productId}`}
              value={variant.id}
              checked={checked}
              onChange={() => onSelect(variant.id)}
            />
            <img className={styles.swatch} src={variant.swatch} alt="" width={22} height={22} decoding="async" />
            <span>{variant.label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
