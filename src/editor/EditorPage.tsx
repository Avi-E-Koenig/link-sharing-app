import type { FormEvent, ReactNode } from 'react';
import { usePageHeading } from '../components/usePageHeading.ts';
import './EditorPage.scss';

/** A tab's card: title and intro, the form body, and the Save footer. */
export function EditorPage({
  title,
  intro,
  children,
  onSave,
  saveDisabled = false,
}: {
  title: string;
  intro: string;
  children: ReactNode;
  onSave: () => void;
  saveDisabled?: boolean;
}) {
  const heading = usePageHeading(title);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!saveDisabled) onSave();
  }

  return (
    <form className="editor-page" noValidate onSubmit={handleSubmit}>
      <div className="editor-page__body">
        <div className="editor-page__intro">
          <h1 className="editor-page__title" ref={heading} tabIndex={-1}>
            {title}
          </h1>
          <p>{intro}</p>
        </div>
        {children}
      </div>
      <div className="editor-page__footer">
        {/* aria-disabled, not disabled: Save turns off right after a save, and a
            disabled button would drop the keyboard focus to the page */}
        <button className="button editor-page__save" type="submit" aria-disabled={saveDisabled}>
          Save
        </button>
      </div>
    </form>
  );
}
