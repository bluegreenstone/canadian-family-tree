import type { Generation, Slot } from '../types';
import { PersonCard } from './PersonCard';
import styles from './GenerationRow.module.css';

interface Props {
  generation: Generation;
  index: number;
  onEdit: (genIndex: number, slot: Slot) => void;
  onDeleteGeneration: (genIndex: number) => void;
  onDeleteSpouse: (genIndex: number) => void;
  onAddSpouse: (genIndex: number) => void;
}

export function GenerationRow({
  generation,
  index,
  onEdit,
  onDeleteGeneration,
  onDeleteSpouse,
  onAddSpouse,
}: Props) {
  const { lineage, spouse, partnerIsCitizen } = generation;
  const spouseIsCoCitizen = index === 0 && partnerIsCitizen;

  if (spouseIsCoCitizen && spouse) {
    // Two G0 citizens: center the couple on the page as a pair.
    return (
      <div className={styles.coupleRow} data-generation-row>
        <PersonCard
          person={lineage}
          label="G0"
          variant="lineage"
          showLeaf
          cardKey="lineage-0"
          onEdit={() => onEdit(0, 'lineage')}
          onDelete={() => onDeleteGeneration(0)}
          deleteTitle="Remove generation G0"
        />
        <PersonCard
          person={spouse}
          label="G0"
          variant="lineage"
          showLeaf
          cardKey="spouse-0"
          onEdit={() => onEdit(0, 'spouse')}
          onDelete={() => onDeleteSpouse(0)}
          deleteTitle="Remove spouse"
        />
      </div>
    );
  }

  return (
    <div className={styles.row} data-generation-row>
      <div />
      <PersonCard
        person={lineage}
        label={`G${index}`}
        variant="lineage"
        showLeaf={index === 0}
        cardKey={`lineage-${index}`}
        onEdit={() => onEdit(index, 'lineage')}
        onDelete={() => onDeleteGeneration(index)}
        deleteTitle={`Remove generation G${index}`}
      />
      <div className={styles.spouseCell}>
        {spouse ? (
          <PersonCard
            person={spouse}
            label={spouseIsCoCitizen ? 'G0' : undefined}
            variant={spouseIsCoCitizen ? 'lineage' : 'spouse'}
            showLeaf={spouseIsCoCitizen}
            cardKey={`spouse-${index}`}
            onEdit={() => onEdit(index, 'spouse')}
            onDelete={() => onDeleteSpouse(index)}
            deleteTitle="Remove spouse"
          />
        ) : (
          <button className={`${styles.addSpouse} ui-action`} onClick={() => onAddSpouse(index)}>
            + Add spouse
          </button>
        )}
      </div>
    </div>
  );
}
