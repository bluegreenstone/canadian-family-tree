import type { Person } from '../types';
import { Silhouette } from './icons/Silhouettes';
import { MapleLeaf } from './icons/MapleLeaf';
import styles from './PersonCard.module.css';

interface Props {
  person: Person;
  /** G-label ('G0', 'G1', …) for lineage people; undefined for spouses. */
  label?: string;
  variant: 'lineage' | 'spouse';
  showLeaf: boolean;
  /** Used by the connector overlay to locate this card. */
  cardKey: string;
  onEdit: () => void;
  onDelete: () => void;
  deleteTitle: string;
}

export function PersonCard({ person, label, variant, showLeaf, cardKey, onEdit, onDelete, deleteTitle }: Props) {
  return (
    <div className={styles.wrap}>
      <div
        className={`${styles.card} ${variant === 'lineage' ? styles.lineage : styles.spouse}`}
        data-person-card={cardKey}
      >
        {showLeaf && (
          <div className={styles.leafClip}>
            <MapleLeaf className={styles.leaf} />
          </div>
        )}
        {label ? (
          <span className={styles.chipG}>{label}</span>
        ) : (
          <span className={styles.chipSpouse}>Spouse</span>
        )}
        <div className={`${styles.actions} ui-action`}>
          <button className={styles.actionBtn} onClick={onEdit} title="Edit" aria-label={`Edit ${person.name || 'person'}`}>
            ✎
          </button>
          <button className={styles.actionBtn} onClick={onDelete} title={deleteTitle} aria-label={deleteTitle}>
            ✕
          </button>
        </div>
        <div className={styles.silWell}>
          <Silhouette gender={person.gender} className={styles.sil} />
        </div>
        <div className={styles.fields}>
          <div className={styles.name}>
            {person.name || <span className={styles.unnamed}>Unnamed</span>}
            {person.gender === 'female' && person.maidenName && (
              <span className={styles.maiden}> (née {person.maidenName})</span>
            )}
          </div>
          {person.dob && (
            <div className={styles.detail}>
              <span className={styles.detailLabel}>Born </span>
              {person.dob}
            </div>
          )}
          {person.dod && (
            <div className={styles.detail}>
              <span className={styles.detailLabel}>Died </span>
              {person.dod}
            </div>
          )}
          {person.placeOfBirth && (
            <div className={styles.detail}>
              <span className={styles.detailLabel}>Place of birth </span>
              {person.placeOfBirth}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
