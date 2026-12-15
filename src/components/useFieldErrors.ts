import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { FieldError } from '../domain/validation.ts';

/**
 * Errors appear when the form is submitted, then update live as the user
 * fixes each field. On a failed submit, focus moves to the first bad field.
 */
export function useFieldErrors<K extends string>(fields: readonly K[]) {
  const [submitted, setSubmitted] = useState(false);
  const refs = useRef(new Map<K, HTMLInputElement | null>());

  const register = (name: K) => (el: HTMLInputElement | null) => {
    refs.current.set(name, el);
  };

  /** Call on submit with every field's current error; returns true when all pass. */
  const check = (errors: Record<K, FieldError>): boolean => {
    setSubmitted(true);
    const first = fields.find((name) => errors[name]);
    if (first) refs.current.get(first)?.focus();
    return !first;
  };

  const shown = (error: FieldError) => (submitted ? error : null);

  /**
   * Shows an error that arrives after an await (e.g. a refused login): render
   * it now, then focus its field so a screen reader reads the description.
   */
  const reportLate = (name: K, show: () => void) => {
    flushSync(show);
    refs.current.get(name)?.focus();
  };

  return { register, check, shown, reportLate };
}
