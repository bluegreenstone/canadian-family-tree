/** True when `s` is a real calendar date in YYYY-MM-DD form. */
export function isValidIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** ISO YYYY-MM-DD strings compare correctly as plain strings. */
export function dodBeforeDob(dob?: string, dod?: string): boolean {
  return Boolean(dob && dod && dod < dob);
}
