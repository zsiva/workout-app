// type="number" inputs keep showing leading zeros the user typed (e.g. "08")
// even after state updates to 8 — a native browser quirk, not fixable via
// React re-renders. Plain text + numeric input mode avoids it entirely, with
// the typed value filtered down to digits here.
export const toDigitsOnly = (value: string): string => value.replace(/\D/g, '')
