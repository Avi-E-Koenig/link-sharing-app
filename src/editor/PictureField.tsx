import { useId, useState, type ChangeEvent } from 'react';
import { readPicture } from '../data/picture.ts';
import './PictureField.scss';

const HINT = 'Image must be below 1024x1024px. Use PNG or JPG format.';

/**
 * The profile picture: a file input inside the upload box (the box is its
 * label). Errors replace the hint, which is a live region, so they're read out.
 */
export function PictureField({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (dataUrl: string) => void;
}) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const result = await readPicture(file);
    // Clear it, so picking the same file again still fires a change
    input.value = '';
    if (result.ok) {
      setError(null);
      onChange(result.dataUrl);
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="picture-field">
      <p className="picture-field__title" id={`${id}-title`}>
        Profile picture
      </p>
      <div className="picture-field__body">
        <label
          className={['picture-field__box', value && 'picture-field__box--filled']
            .filter(Boolean)
            .join(' ')}
          style={value ? { backgroundImage: `url("${value}")` } : undefined}
        >
          <input
            className="picture-field__input"
            type="file"
            accept="image/png,image/jpeg"
            aria-labelledby={`${id}-title ${id}-action`}
            aria-describedby={`${id}-hint`}
            aria-invalid={error ? 'true' : 'false'}
            onChange={handleChange}
          />
          <span className="picture-field__icon" />
          <span className="picture-field__action" id={`${id}-action`}>
            {value ? 'Change Image' : '+ Upload Image'}
          </span>
        </label>
        <p
          className={['picture-field__hint', error && 'picture-field__hint--error']
            .filter(Boolean)
            .join(' ')}
          id={`${id}-hint`}
          aria-live="polite"
        >
          {error ?? HINT}
        </p>
      </div>
    </div>
  );
}
