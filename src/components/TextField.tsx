import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import './TextField.scss';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string;
  /** file name in public/images, shown inside the field on the left */
  icon?: string;
  error?: string | null;
  /** always-visible help text under the field */
  hint?: string;
  /** label beside the field (profile form) instead of above it */
  inline?: boolean;
  /** id of help text rendered elsewhere that also describes this field */
  describedBy?: string;
};

/**
 * A labelled input. The error sits inside the field on the right, as in the
 * design, and is tied to the input with aria-describedby (with the hint).
 */
export const TextField = forwardRef<HTMLInputElement, Props>(function TextField(
  { label, icon, error = null, hint, inline = false, describedBy: extra, className, ...input },
  ref,
) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null, extra]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={[
        'text-field',
        inline && 'text-field--inline',
        error && 'text-field--invalid',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <label className="text-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="text-field__control">
        {icon && <img className="text-field__icon" src={`/images/${icon}`} alt="" />}
        <input
          ref={ref}
          id={id}
          className="text-field__input"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy || undefined}
          {...input}
        />
        {error && (
          <span className="text-field__error" id={errorId}>
            {error}
          </span>
        )}
      </div>
      {hint && (
        <p className="text-field__hint" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
});
