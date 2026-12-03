import styles from './EmptyReview.module.css';

export function EmptyReview({ onStartBuilding }: { onStartBuilding: () => void }) {
  return (
    <div className={styles.empty}>
      <p className={styles.title}>Your system is empty</p>
      <p className={styles.text}>Add a camera to start building your protection.</p>
      <button type="button" className={styles.action} onClick={onStartBuilding}>
        Choose your cameras
      </button>
    </div>
  );
}
