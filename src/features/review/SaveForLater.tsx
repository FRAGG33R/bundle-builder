import { useHasUnsavedChanges, useSystemActions, useSystemStore } from '../../store/hooks';
import type { SaveStatus } from '../../store/systemStore';
import styles from './SaveForLater.module.css';

function statusMessage(status: SaveStatus, hasUnsavedChanges: boolean): string {
  if (status === 'failed') return 'We couldn’t save on this device. Check that browser storage is on, then try again.';
  if (hasUnsavedChanges) return status === 'idle' ? '' : 'You have changes that aren’t saved yet.';
  if (status === 'saved') return 'Saved. Your system will be here when you come back.';
  if (status === 'restored') return 'Welcome back! We restored your saved system.';
  return '';
}

export function SaveForLater() {
  const { save } = useSystemActions();
  const status = useSystemStore((state) => state.saveStatus);
  const hasUnsavedChanges = useHasUnsavedChanges();

  return (
    <div className={styles.root}>
      <button type="button" className={styles.link} onClick={save}>
        Save my system for later
      </button>
      <p className={styles.status} role="status" data-tone={status === 'failed' ? 'error' : 'neutral'}>
        {statusMessage(status, hasUnsavedChanges)}
      </p>
    </div>
  );
}
