import type { ReactNode } from 'react';
import styles from './ProductGrid.module.css';

/** Two columns when the step is wide enough; an odd last card is centered (Figma "Frame 547"). */
export function ProductGrid({ children }: { children: ReactNode }) {
  return <ul className={styles.grid}>{children}</ul>;
}

export function ProductGridItem({ children }: { children: ReactNode }) {
  return <li className={styles.item}>{children}</li>;
}
