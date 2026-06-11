import { useRef, useState } from 'react';
import type { PersonFields, Slot } from './types';
import { useTreeStore } from './hooks/useTreeStore';
import { clearTree } from './lib/storage';
import { exportTreePdf } from './lib/pdfExport';
import { Toolbar } from './components/Toolbar';
import { TreeView } from './components/TreeView';
import { PersonFormDialog } from './components/PersonFormDialog';
import type { PersonFormContext } from './components/PersonFormDialog';
import { ConfirmDialog } from './components/ConfirmDialog';
import type { ConfirmRequest } from './components/ConfirmDialog';

type EditTarget =
  | { kind: 'new-generation' }
  | { kind: 'new-spouse'; genIndex: number }
  | { kind: 'edit'; genIndex: number; slot: Slot };

export default function App() {
  const { tree, dispatch } = useTreeStore();
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);
  const [exporting, setExporting] = useState(false);
  const treeRef = useRef<HTMLDivElement>(null);

  const generations = tree.generations;

  function formContext(): PersonFormContext | null {
    if (!editTarget) return null;
    switch (editTarget.kind) {
      case 'new-generation':
        return {
          title:
            generations.length === 0
              ? 'Add the Canadian citizen (G0)'
              : `Add generation G${generations.length}`,
          initial: null,
          showCitizenToggle: false,
          initialIsCitizen: false,
        };
      case 'new-spouse':
        return {
          title: `Add spouse of G${editTarget.genIndex}`,
          initial: null,
          showCitizenToggle: editTarget.genIndex === 0,
          initialIsCitizen: false,
        };
      case 'edit': {
        const gen = generations[editTarget.genIndex];
        if (!gen) return null;
        const isSpouse = editTarget.slot === 'spouse';
        return {
          title: isSpouse ? `Edit spouse of G${editTarget.genIndex}` : `Edit G${editTarget.genIndex}`,
          initial: isSpouse ? gen.spouse : gen.lineage,
          showCitizenToggle: isSpouse && editTarget.genIndex === 0,
          initialIsCitizen: gen.partnerIsCitizen,
        };
      }
    }
  }

  function handleSave(fields: PersonFields, isCitizen: boolean) {
    if (!editTarget) return;
    switch (editTarget.kind) {
      case 'new-generation':
        dispatch({ type: 'ADD_GENERATION', fields });
        break;
      case 'new-spouse':
        dispatch({ type: 'SET_SPOUSE', genIndex: editTarget.genIndex, fields, isCitizen });
        break;
      case 'edit':
        dispatch({
          type: 'UPDATE_PERSON',
          genIndex: editTarget.genIndex,
          slot: editTarget.slot,
          fields,
          isCitizen,
        });
        break;
    }
    setEditTarget(null);
  }

  function handleDeleteGeneration(genIndex: number) {
    const gen = generations[genIndex];
    const name = gen.lineage.name || 'this person';
    const isLast = genIndex === generations.length - 1;
    const isMiddle = !isLast;
    const body =
      generations.length === 1
        ? `This removes ${name}${gen.spouse ? ' and their spouse' : ''}, leaving an empty tree.`
        : isMiddle
          ? `This removes G${genIndex} (${name})${gen.spouse ? ' and their spouse' : ''}. The generations below will shift up and be re-labeled (G${genIndex + 1} becomes G${genIndex}, and so on).`
          : `This removes G${genIndex} (${name})${gen.spouse ? ' and their spouse' : ''}.`;
    setConfirm({
      title: `Remove generation G${genIndex}?`,
      body,
      confirmLabel: 'Remove',
      onConfirm: () => {
        dispatch({ type: 'REMOVE_GENERATION', genIndex });
        setConfirm(null);
      },
    });
  }

  function handleDeleteSpouse(genIndex: number) {
    const spouse = generations[genIndex]?.spouse;
    setConfirm({
      title: 'Remove spouse?',
      body: `This removes ${spouse?.name || 'the spouse'} from generation G${genIndex}.`,
      confirmLabel: 'Remove',
      onConfirm: () => {
        dispatch({ type: 'REMOVE_SPOUSE', genIndex });
        setConfirm(null);
      },
    });
  }

  function handleReset() {
    setConfirm({
      title: 'Reset the tree?',
      body: 'This permanently deletes every person in the tree from this browser. This cannot be undone.',
      confirmLabel: 'Delete everything',
      onConfirm: () => {
        clearTree();
        dispatch({ type: 'RESET' });
        setConfirm(null);
      },
    });
  }

  async function handleExportPdf() {
    if (!treeRef.current || exporting) return;
    setExporting(true);
    try {
      await exportTreePdf(treeRef.current);
    } catch (err) {
      console.error('PDF export failed', err);
      alert('Sorry — the PDF could not be generated. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <Toolbar
        canAddGeneration={true}
        canExport={generations.length > 0}
        exporting={exporting}
        nextGenLabel={`G${generations.length}`}
        onAddGeneration={() => setEditTarget({ kind: 'new-generation' })}
        onExportPdf={handleExportPdf}
        onReset={handleReset}
      />
      <main>
        <TreeView
          tree={tree}
          treeRef={treeRef}
          onAddGeneration={() => setEditTarget({ kind: 'new-generation' })}
          onEdit={(genIndex, slot) => setEditTarget({ kind: 'edit', genIndex, slot })}
          onDeleteGeneration={handleDeleteGeneration}
          onDeleteSpouse={handleDeleteSpouse}
          onAddSpouse={(genIndex) => setEditTarget({ kind: 'new-spouse', genIndex })}
        />
      </main>
      <PersonFormDialog context={formContext()} onSave={handleSave} onCancel={() => setEditTarget(null)} />
      <ConfirmDialog request={confirm} onCancel={() => setConfirm(null)} />
    </>
  );
}
