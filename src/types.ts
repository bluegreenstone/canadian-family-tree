export type Gender = 'male' | 'female';

export type Slot = 'lineage' | 'spouse';

export interface Person {
  id: string;
  name: string;
  gender: Gender;
  /** Only used when gender is female. */
  maidenName?: string;
  /** ISO YYYY-MM-DD, empty string / undefined when unknown */
  dob?: string;
  dod?: string;
  placeOfBirth?: string;
}

export interface Generation {
  id: string;
  /** The person through whom citizenship descends — carries the G-label. */
  lineage: Person;
  spouse: Person | null;
  /**
   * Only meaningful at generation 0: when true, the partner is a second G0
   * citizen (maple leaf, G0 label, full lineage styling). When false the
   * partner is an ordinary unlabeled spouse.
   */
  partnerIsCitizen: boolean;
}

export interface TreeState {
  schemaVersion: 1;
  /** Index = generation number; index 0 = G0, last index = the applicant. */
  generations: Generation[];
}

export type PersonFields = Omit<Person, 'id'>;
