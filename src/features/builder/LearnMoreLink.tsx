import styles from './Card.module.css';

export function LearnMoreLink({ href, itemName }: { href: string; itemName: string }) {
  return (
    <a className={styles.learnMore} href={href} target="_blank" rel="noopener noreferrer">
      Learn More<span className="visually-hidden"> about {itemName} (opens in a new tab)</span>
    </a>
  );
}
