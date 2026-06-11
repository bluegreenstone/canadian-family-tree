import type { RefObject } from 'react';
import type { Slot, TreeState } from '../types';
import { GenerationRow } from './GenerationRow';
import { ConnectorOverlay } from './ConnectorOverlay';
import { MapleLeaf } from './icons/MapleLeaf';
import styles from './TreeView.module.css';

interface Props {
  tree: TreeState;
  treeRef: RefObject<HTMLDivElement | null>;
  onAddGeneration: () => void;
  onEdit: (genIndex: number, slot: Slot) => void;
  onDeleteGeneration: (genIndex: number) => void;
  onDeleteSpouse: (genIndex: number) => void;
  onAddSpouse: (genIndex: number) => void;
}

export function TreeView({
  tree,
  treeRef,
  onAddGeneration,
  onEdit,
  onDeleteGeneration,
  onDeleteSpouse,
  onAddSpouse,
}: Props) {
  if (tree.generations.length === 0) {
    return (
      <div className={styles.empty}>
        <MapleLeaf className={styles.emptyLeaf} />
        <div className={styles.emptyTitle}>Start your family tree</div>
        <p className={styles.emptyBody}>
          Begin with the original Canadian citizen (G0) at the top of the lineage, then add each
          generation downward until you reach yourself, the applicant. Everything you enter stays in
          this browser.
        </p>
        <button className={styles.emptyBtn} onClick={onAddGeneration}>
          Add the Canadian citizen (G0)
        </button>
      </div>
    );
  }

  const nextLabel = `G${tree.generations.length}`;

  return (
    <div className={styles.viewport}>
      <div className={styles.tree} ref={treeRef}>
        <ConnectorOverlay containerRef={treeRef} tree={tree} />
        {tree.generations.map((gen, i) => (
          <GenerationRow
            key={gen.id}
            generation={gen}
            index={i}
            onEdit={onEdit}
            onDeleteGeneration={onDeleteGeneration}
            onDeleteSpouse={onDeleteSpouse}
            onAddSpouse={onAddSpouse}
          />
        ))}
      </div>
      <div className={styles.addGenRow}>
        <button className={styles.addGenBtn} onClick={onAddGeneration}>
          + Add next generation ({nextLabel})
        </button>
      </div>
    </div>
  );
}
