import { useEffect, useRef } from 'react';
import styles from './ConfirmDialog.module.css';

export interface ConfirmRequest {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
}

interface Props {
  request: ConfirmRequest | null;
  onCancel: () => void;
}

export function ConfirmDialog({ request, onCancel }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (request && !dialog.open) dialog.showModal();
    if (!request && dialog.open) dialog.close();
  }, [request]);

  return (
    <dialog ref={dialogRef} className={styles.dialog} onCancel={onCancel}>
      {request && (
        <div className={styles.inner}>
          <h2 className={styles.title}>{request.title}</h2>
          <p className={styles.body}>{request.body}</p>
          <div className={styles.buttons}>
            <button className={`${styles.btn} ${styles.cancel}`} onClick={onCancel}>
              Cancel
            </button>
            <button className={`${styles.btn} ${styles.confirm}`} onClick={request.onConfirm}>
              {request.confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
