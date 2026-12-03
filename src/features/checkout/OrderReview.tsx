import { CloseIcon } from '../../components/icons/ControlIcons';
import { PlanBadgeIcon } from '../../components/icons/PlanBadgeIcon';
import { PlanName } from '../../components/ui/PlanName';
import { PriceStack } from '../../components/ui/PriceStack';
import type { PlanLine, ProductLine } from '../../domain/selectors';
import { productDisplayName } from '../../domain/selectors';
import { useCatalog, useFormatMoney, useReviewGroups, useTotals } from '../../store/hooks';
import styles from './CheckoutDialog.module.css';

interface OrderReviewProps {
  titleId: string;
  onPlaceOrder: () => void;
  onClose: () => void;
}

export function OrderReview({ titleId, onPlaceOrder, onClose }: OrderReviewProps) {
  const { shipping } = useCatalog().catalog;
  const totals = useTotals();
  const formatMoney = useFormatMoney();
  const lines = useReviewGroups().flatMap((group) => group.lines);
  const hasPlan = totals.planTotal > 0;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>
            Review your order
          </h2>
          <p className={styles.subtitle}>
            {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
            {hasPlan ? ' + monthly plan' : ''} · Free shipping
          </p>
        </div>
        <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close checkout">
          <CloseIcon />
        </button>
      </header>

      <div className={styles.body}>
        <ul className={styles.lines} aria-label="Items in your order">
          {lines.map((line) =>
            line.kind === 'plan' ? <PlanRow key={line.key} line={line} /> : <ProductRow key={line.key} line={line} />,
          )}
        </ul>
      </div>

      <section className={styles.summary} aria-label="Order total">
        <dl className={styles.breakdown}>
          <div className={styles.row}>
            <dt>Items</dt>
            <dd>{formatMoney(totals.itemsTotal)}</dd>
          </div>
          {hasPlan ? (
            <div className={styles.row}>
              <dt>Plan, first month</dt>
              <dd>{formatMoney(totals.planTotal)}</dd>
            </div>
          ) : null}
          <div className={styles.row}>
            <dt>{shipping.label}</dt>
            <dd>
              {shipping.compareAtPrice ? (
                <s className={styles.struck}>
                  <span className="visually-hidden">Regular price </span>
                  {formatMoney(shipping.compareAtPrice)}
                </s>
              ) : null}
              <span className={styles.free}>{shipping.price === 0 ? 'FREE' : formatMoney(shipping.price)}</span>
            </dd>
          </div>
        </dl>

        <div className={styles.due}>
          <p className={styles.dueLabel}>Due today</p>
          <p className={styles.dueValue}>{formatMoney(totals.total)}</p>
        </div>

        {totals.savings > 0 || totals.monthlyPayment > 0 ? (
          <p className={styles.meta}>
            {totals.savings > 0 ? (
              <span className={styles.savings}>You’re saving {formatMoney(totals.savings)}</span>
            ) : null}
            {totals.monthlyPayment > 0 ? <span>or as low as {formatMoney(totals.monthlyPayment)}/mo</span> : null}
          </p>
        ) : null}
      </section>

      <footer className={styles.footer}>
        <button type="button" className={styles.primary} onClick={onPlaceOrder} data-autofocus>
          Place order · {formatMoney(totals.total)}
        </button>
        <p className={styles.note}>This is a prototype checkout, so no payment is taken.</p>
      </footer>
    </>
  );
}

function ProductRow({ line }: { line: ProductLine }) {
  const details = [line.variant?.label, line.locked ? 'Included' : `Qty ${line.quantity}`].filter(Boolean).join(' · ');
  return (
    <li className={styles.line}>
      <span className={styles.thumb}>
        <img src={line.thumbnail} alt="" width={44} height={44} decoding="async" />
      </span>
      <div className={styles.lineText}>
        <p className={styles.lineName}>{productDisplayName(line.product)}</p>
        <p className={styles.lineMeta}>{details}</p>
      </div>
      <PriceStack variant="line" price={line.price} compareAtPrice={line.compareAtPrice} />
    </li>
  );
}

function PlanRow({ line: { plan } }: { line: PlanLine }) {
  return (
    <li className={styles.line}>
      <span className={styles.thumb}>
        <PlanBadgeIcon />
      </span>
      <div className={styles.lineText}>
        <p className={styles.lineName}>
          <PlanName brand={plan.brand} tier={plan.tier} />
        </p>
        <p className={styles.lineMeta}>Billed monthly, cancel anytime</p>
      </div>
      <PriceStack variant="line" price={plan.pricePerMonth} compareAtPrice={plan.compareAtPricePerMonth} suffix="/mo" />
    </li>
  );
}
