import { DeliveryIcon } from '../../components/icons/DeliveryIcon';
import { PriceStack } from '../../components/ui/PriceStack';
import { useCatalog } from '../../store/hooks';
import groupStyles from './ReviewGroupSection.module.css';
import styles from './LineItem.module.css';

export function ShippingLine() {
  const { shipping } = useCatalog().catalog;
  return (
    <div className={groupStyles.group}>
      <div className={styles.line}>
        <span className={styles.thumb}>
          <DeliveryIcon className={styles.shippingIcon} />
        </span>
        <p className={styles.name}>{shipping.label}</p>
        <PriceStack variant="line" price={shipping.price} compareAtPrice={shipping.compareAtPrice} />
      </div>
    </div>
  );
}
