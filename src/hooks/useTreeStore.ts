import { useEffect, useReducer } from 'react';
import type { PersonFields, Slot, TreeState } from '../types';
import { loadTree, saveTree } from '../lib/storage';
import {
  addGeneration,
  createDefaultTree,
  removeGeneration,
  removeSpouse,
  setSpouse,
  updatePerson,
} from '../lib/treeOps';

export type TreeAction =
  | { type: 'ADD_GENERATION'; fields: PersonFields }
  | { type: 'SET_SPOUSE'; genIndex: number; fields: PersonFields; isCitizen?: boolean }
  | { type: 'UPDATE_PERSON'; genIndex: number; slot: Slot; fields: PersonFields; isCitizen?: boolean }
  | { type: 'REMOVE_SPOUSE'; genIndex: number }
  | { type: 'REMOVE_GENERATION'; genIndex: number }
  | { type: 'RESET' };

function reducer(tree: TreeState, action: TreeAction): TreeState {
  switch (action.type) {
    case 'ADD_GENERATION':
      return addGeneration(tree, action.fields);
    case 'SET_SPOUSE':
      return setSpouse(tree, action.genIndex, action.fields, action.isCitizen);
    case 'UPDATE_PERSON':
      return updatePerson(tree, action.genIndex, action.slot, action.fields, action.isCitizen);
    case 'REMOVE_SPOUSE':
      return removeSpouse(tree, action.genIndex);
    case 'REMOVE_GENERATION':
      return removeGeneration(tree, action.genIndex);
    case 'RESET':
      return createDefaultTree();
  }
}

export function useTreeStore() {
  const [tree, dispatch] = useReducer(reducer, undefined, () => loadTree() ?? createDefaultTree());

  useEffect(() => {
    saveTree(tree);
  }, [tree]);

  return { tree, dispatch };
}
