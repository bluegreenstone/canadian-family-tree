import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Gender, Person, PersonFields } from '../types';
import { dodBeforeDob, isValidIsoDate } from '../lib/validation';
import { MaleSilhouette, FemaleSilhouette } from './icons/Silhouettes';
import styles from './PersonFormDialog.module.css';

export interface PersonFormContext {
  title: string;
  initial: Person | null;
  /** Show the "also a Canadian citizen" checkbox (G0 partner only). */
  showCitizenToggle: boolean;
  initialIsCitizen: boolean;
}

interface Props {
  context: PersonFormContext | null;
  onSave: (fields: PersonFields, isCitizen: boolean) => void;
  onCancel: () => void;
}

export function PersonFormDialog({ context, onSave, onCancel }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [maidenName, setMaidenName] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [dob, setDob] = useState('');
  const [dod, setDod] = useState('');
  const [placeOfBirth, setPlaceOfBirth] = useState('');
  const [isCitizen, setIsCitizen] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (context) {
      setName(context.initial?.name ?? '');
      setMaidenName(context.initial?.maidenName ?? '');
      setGender(context.initial?.gender ?? '');
      setDob(context.initial?.dob ?? '');
      setDod(context.initial?.dod ?? '');
      setPlaceOfBirth(context.initial?.placeOfBirth ?? '');
      setIsCitizen(context.initialIsCitizen);
      setShowErrors(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [context]);

  const nameError = showErrors && !name.trim() ? 'Name is required.' : null;
  const genderError = showErrors && !gender ? 'Select a gender.' : null;
  const dobError =
    showErrors && dob.trim() && !isValidIsoDate(dob.trim()) ? 'Use YYYY-MM-DD format.' : null;
  const dodError =
    showErrors && dod.trim() && !isValidIsoDate(dod.trim()) ? 'Use YYYY-MM-DD format.' : null;
  const dodWarning =
    isValidIsoDate(dob.trim()) && isValidIsoDate(dod.trim()) && dodBeforeDob(dob.trim(), dod.trim());

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const dobBad = dob.trim() !== '' && !isValidIsoDate(dob.trim());
    const dodBad = dod.trim() !== '' && !isValidIsoDate(dod.trim());
    if (!name.trim() || !gender || dobBad || dodBad) {
      setShowErrors(true);
      return;
    }
    onSave(
      {
        name: name.trim(),
        gender,
        maidenName: gender === 'female' ? maidenName.trim() || undefined : undefined,
        dob: dob.trim() || undefined,
        dod: dod.trim() || undefined,
        placeOfBirth: placeOfBirth.trim() || undefined,
      },
      isCitizen,
    );
  }

  if (!context) return <dialog ref={dialogRef} className={styles.dialog} />;

  return (
    <dialog ref={dialogRef} className={styles.dialog} onCancel={onCancel}>
      <form className={styles.inner} onSubmit={handleSubmit}>
        <h2 className={styles.title}>{context.title}</h2>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="pf-name">
            Full name <span className={styles.required}>*</span>
          </label>
          <input
            id="pf-name"
            className={`${styles.input} ${nameError ? styles.inputError : ''}`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          {nameError && <div className={styles.error}>{nameError}</div>}
        </div>

        <div className={styles.field}>
          <span className={styles.label}>
            Gender <span className={styles.required}>*</span>
          </span>
          <div className={styles.genderRow}>
            <label
              className={`${styles.genderOption} ${gender === 'male' ? styles.genderSelected : ''}`}
            >
              <input
                type="radio"
                name="gender"
                checked={gender === 'male'}
                onChange={() => setGender('male')}
              />
              <MaleSilhouette className={styles.genderSil} />
              Male
            </label>
            <label
              className={`${styles.genderOption} ${gender === 'female' ? styles.genderSelected : ''}`}
            >
              <input
                type="radio"
                name="gender"
                checked={gender === 'female'}
                onChange={() => setGender('female')}
              />
              <FemaleSilhouette className={styles.genderSil} />
              Female
            </label>
          </div>
          {genderError && <div className={styles.error}>{genderError}</div>}
        </div>

        {gender === 'female' && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="pf-maiden">
              Maiden name
            </label>
            <input
              id="pf-maiden"
              className={styles.input}
              type="text"
              value={maidenName}
              onChange={(e) => setMaidenName(e.target.value)}
              placeholder="Family name at birth, if different"
            />
          </div>
        )}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="pf-dob">
            Date of birth
          </label>
          <input
            id="pf-dob"
            className={`${styles.input} ${dobError ? styles.inputError : ''}`}
            type="text"
            inputMode="numeric"
            placeholder="YYYY-MM-DD"
            maxLength={10}
            value={dob}
            onChange={(e) => setDob(e.target.value)}
          />
          {dobError && <div className={styles.error}>{dobError}</div>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="pf-dod">
            Date of death <span style={{ fontWeight: 400, color: 'var(--muted-ink)' }}>(if deceased)</span>
          </label>
          <input
            id="pf-dod"
            className={`${styles.input} ${dodError ? styles.inputError : ''}`}
            type="text"
            inputMode="numeric"
            placeholder="YYYY-MM-DD"
            maxLength={10}
            value={dod}
            onChange={(e) => setDod(e.target.value)}
          />
          {dodError && <div className={styles.error}>{dodError}</div>}
        </div>

        {dodWarning && (
          <div className={styles.warning}>⚠ Date of death is before date of birth.</div>
        )}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="pf-pob">
            Place of birth
          </label>
          <input
            id="pf-pob"
            className={styles.input}
            type="text"
            value={placeOfBirth}
            onChange={(e) => setPlaceOfBirth(e.target.value)}
            placeholder="e.g. Toronto, Ontario, Canada"
          />
        </div>

        {context.showCitizenToggle && (
          <label className={styles.citizenRow}>
            <input
              type="checkbox"
              checked={isCitizen}
              onChange={(e) => setIsCitizen(e.target.checked)}
            />
            <span>
              <strong>Also a Canadian citizen (second G0).</strong> They will be labeled G0 with the
              maple leaf, instead of appearing as an unlabeled spouse.
            </span>
          </label>
        )}

        <div className={styles.buttons}>
          <button type="button" className={`${styles.btn} ${styles.cancel}`} onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className={`${styles.btn} ${styles.save}`}>
            Save
          </button>
        </div>
      </form>
    </dialog>
  );
}
