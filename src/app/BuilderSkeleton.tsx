import styles from './BuilderSkeleton.module.css';

/** Mirrors the real layout so nothing jumps when the catalog arrives. */
export function BuilderSkeleton() {
  return (
    <div className={styles.page} aria-busy="true">
      <p className="visually-hidden" role="status">
        Loading your bundle builder…
      </p>
      <div className={styles.layout} aria-hidden="true">
        <div className={styles.builder}>
          <div className={styles.openStep}>
            <div className={styles.line} />
            <div className={styles.grid}>
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className={styles.card} />
              ))}
            </div>
          </div>
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className={styles.closedStep} />
          ))}
        </div>
        <div className={styles.review} />
      </div>
    </div>
  );
}
