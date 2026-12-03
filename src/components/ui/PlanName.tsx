import styles from './PlanName.module.css';

/** "Cam Unlimited" with the tier in the accent color, as in the Figma plan row. */
export function PlanName({ brand, tier }: { brand: string; tier: string }) {
  return (
    <span className={styles.name}>
      {brand} <span className={styles.tier}>{tier}</span>
    </span>
  );
}
