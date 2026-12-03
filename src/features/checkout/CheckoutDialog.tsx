import { useId, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { flushSync } from 'react-dom';
import styles from './CheckoutDialog.module.css';
import { OrderPlaced } from './OrderPlaced';
import { OrderReview } from './OrderReview';

export interface CheckoutDialogHandle {
  open: () => void;
}

type View = 'closed' | 'review' | 'placed';

/**
 * Native <dialog>: focus trapping, Esc to close, inert page and top-layer stacking come free.
 * Content is only mounted while open, so the order is always a fresh snapshot of the system.
 */
export function CheckoutDialog({ ref }: { ref?: Ref<CheckoutDialogHandle> }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [view, setView] = useState<View>('closed');

  useImperativeHandle(ref, () => ({
    open: () => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      flushSync(() => setView('review')); // render content before showing the dialog
      dialog.showModal();
      // showModal() focuses the first focusable (the close button); start on the main action instead.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    },
  }));

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      closedby="any"
      onClose={() => setView('closed')}
    >
      {view === 'review' ? (
        <OrderReview titleId={titleId} onPlaceOrder={() => setView('placed')} onClose={close} />
      ) : null}
      {view === 'placed' ? <OrderPlaced titleId={titleId} onDone={close} /> : null}
    </dialog>
  );
}
