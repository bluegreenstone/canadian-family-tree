import type { Person, PersonFields, Slot, TreeState } from '../types';

export function createDefaultTree(): TreeState {
  return { schemaVersion: 1, generations: [] };
}

export function createPerson(fields: PersonFields): Person {
  return { id: crypto.randomUUID(), ...fields };
}

export function addGeneration(tree: TreeState, fields: PersonFields): TreeState {
  return {
    ...tree,
    generations: [
      ...tree.generations,
      { id: crypto.randomUUID(), lineage: createPerson(fields), spouse: null, partnerIsCitizen: false },
    ],
  };
}

export function setSpouse(
  tree: TreeState,
  genIndex: number,
  fields: PersonFields,
  isCitizen = false,
): TreeState {
  return {
    ...tree,
    generations: tree.generations.map((g, i) =>
      i === genIndex
        ? { ...g, spouse: createPerson(fields), partnerIsCitizen: genIndex === 0 && isCitizen }
        : g,
    ),
  };
}

export function updatePerson(
  tree: TreeState,
  genIndex: number,
  slot: Slot,
  fields: PersonFields,
  isCitizen?: boolean,
): TreeState {
  return {
    ...tree,
    generations: tree.generations.map((g, i) => {
      if (i !== genIndex) return g;
      if (slot === 'lineage') return { ...g, lineage: { ...g.lineage, ...fields } };
      return {
        ...g,
        spouse: g.spouse ? { ...g.spouse, ...fields } : g.spouse,
        partnerIsCitizen: genIndex === 0 && isCitizen !== undefined ? isCitizen : g.partnerIsCitizen,
      };
    }),
  };
}

export function removeSpouse(tree: TreeState, genIndex: number): TreeState {
  return {
    ...tree,
    generations: tree.generations.map((g, i) =>
      i === genIndex ? { ...g, spouse: null, partnerIsCitizen: false } : g,
    ),
  };
}

/**
 * Removes a generation. Lower generations shift up; because G-labels are
 * derived from array index, re-labeling (G3 → G2, …) is automatic.
 */
export function removeGeneration(tree: TreeState, genIndex: number): TreeState {
  return {
    ...tree,
    generations: tree.generations.filter((_, i) => i !== genIndex),
  };
}
