import { Component, type ErrorInfo, type ReactNode } from 'react';
import styles from './CatalogErrorBoundary.module.css';

interface Props {
  onRetry: () => void;
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class CatalogErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[bundle-builder] Failed to load the catalog', error, info.componentStack);
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className={styles.wrapper} role="alert">
        <h1 className={styles.title}>We couldn’t load the products</h1>
        <p className={styles.text}>
          Check your connection and try again. If you’re running locally, make sure the API is running with{' '}
          <code>npm run dev</code>.
        </p>
        <button type="button" className={styles.retry} onClick={this.props.onRetry}>
          Try again
        </button>
      </div>
    );
  }
}
