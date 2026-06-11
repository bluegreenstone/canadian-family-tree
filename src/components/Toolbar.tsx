import { MapleLeaf } from './icons/MapleLeaf';
import styles from './Toolbar.module.css';

interface Props {
  canAddGeneration: boolean;
  canExport: boolean;
  exporting: boolean;
  nextGenLabel: string;
  onAddGeneration: () => void;
  onExportPdf: () => void;
  onReset: () => void;
}

export function Toolbar({
  canAddGeneration,
  canExport,
  exporting,
  nextGenLabel,
  onAddGeneration,
  onExportPdf,
  onReset,
}: Props) {
  return (
    <header className={`${styles.bar} no-print`}>
      <div className={styles.titleGroup}>
        <MapleLeaf className={styles.leafIcon} />
        <span className={styles.title}>Family Tree — Canadian Citizenship by Descent</span>
      </div>
      <span className={styles.privacy}>🔒 All data stays in your browser</span>
      <button
        className={`${styles.btn} ${styles.primary}`}
        onClick={onAddGeneration}
        disabled={!canAddGeneration}
      >
        + Add generation ({nextGenLabel})
      </button>
      <button
        className={`${styles.btn} ${styles.secondary}`}
        onClick={onExportPdf}
        disabled={!canExport || exporting}
      >
        {exporting ? 'Preparing PDF…' : 'Download as PDF'}
      </button>
      <button className={`${styles.btn} ${styles.danger}`} onClick={onReset}>
        Reset
      </button>
    </header>
  );
}
