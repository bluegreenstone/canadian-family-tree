import type { Generation, Person, TreeState } from '../types';

const STORAGE_KEY = 'canFamilyTree:v1';

function isValidPerson(p: unknown): p is Person {
  if (typeof p !== 'object' || p === null) return false;
  const o = p as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.name === 'string' &&
    (o.gender === 'male' || o.gender === 'female')
  );
}

function isValidGeneration(g: unknown): g is Generation {
  if (typeof g !== 'object' || g === null) return false;
  const o = g as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    isValidPerson(o.lineage) &&
    (o.spouse === null || isValidPerson(o.spouse)) &&
    typeof o.partnerIsCitizen === 'boolean'
  );
}

function isValidTree(t: unknown): t is TreeState {
  if (typeof t !== 'object' || t === null) return false;
  const o = t as Record<string, unknown>;
  return (
    o.schemaVersion === 1 &&
    Array.isArray(o.generations) &&
    o.generations.every(isValidGeneration)
  );
}

/** Never throws — corrupt or missing data yields null. */
export function loadTree(): TreeState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidTree(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveTree(tree: TreeState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tree));
  } catch {
    // Storage full or unavailable — the in-memory tree still works.
  }
}

export function clearTree(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
