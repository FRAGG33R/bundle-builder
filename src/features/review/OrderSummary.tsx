import { useRef } from 'react';
import { useCatalog, useFormatMoney, useTotals } from '../../store/hooks';
import { CheckoutDialog, type CheckoutDialogHandle } from '../checkout/CheckoutDialog';
import styles from './OrderSummary.module.css';
import { SaveForLater } from './SaveForLater';

export function OrderSummary() {
  const { guarantee } = useCatalog().catalog;
  const totals = useTotals();
  const formatMoney = useFormatMoney();
  const dialogRef = useRef<CheckoutDialogHandle>(null);

  return (
    <div className={styles.summary}>
      {/* One grid, two arrangements: badge beside the totals (desktop/phone) or beside the guarantee copy (tablet). */}
      <div className={styles.totalsRow}>
        <img
          className={styles.guarantee}
          src={guarantee.image}
          alt={guarantee.alt}
          width={78}
          height={78}
          loading="lazy"
          decoding="async"
        />
        <p className={styles.guaranteeCopy}>
          <strong className={styles.guaranteeTitle}>{guarantee.title}</strong>
          <span>{guarantee.text}</span>
        </p>
        {totals.monthlyPayment > 0 ? (
          <p className={styles.financing}>as low as {formatMoney(totals.monthlyPayment)}/mo</p>
        ) : null}
        <p className={styles.totalLine} aria-live="polite" aria-atomic="true">
          {totals.savings > 0 ? (
            <s className={styles.compareTotal}>
              <span className="visually-hidden">Regular total </span>
              {formatMoney(totals.compareAtTotal)}
            </s>
          ) : null}
          <strong className={styles.total}>
            <span className="visually-hidden">Total due today </span>
            {formatMoney(totals.total)}
          </strong>
        </p>
      </div>

      <div className={styles.checkout}>
        {totals.savings > 0 ? (
          <p className={styles.savings}>
            Congrats! You’re saving {formatMoney(totals.savings)} on your security bundle!
          </p>
        ) : null}
        <button
          type="button"
          className={styles.checkoutButton}
          disabled={totals.isEmpty}
          onClick={() => dialogRef.current?.open()}
        >
          Checkout
        </button>
      </div>

      <SaveForLater />
      <CheckoutDialog ref={dialogRef} />
    </div>
  );
}
