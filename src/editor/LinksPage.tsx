import { useEffect, useRef, useState } from 'react';
import { useFieldErrors } from '../components/useFieldErrors.ts';
import { getPlatform } from '../domain/platforms.ts';
import { validateLinkUrl } from '../domain/validation.ts';
import { EditorPage } from './EditorPage.tsx';
import { LinkCard } from './LinkCard.tsx';
import { SortableLinks } from './SortableLinks.tsx';
import { useEditor } from './useEditor.ts';
import './LinksPage.scss';

/** Where focus goes after the list changes: a link's platform, or the Add button. */
type FocusTarget = { linkId: string } | 'last' | 'add' | null;

export function LinksPage() {
  const { links, saved, dispatch, saveLinks, showToast } = useEditor();
  const ids = links.map((l) => l.id);
  const { register, check, shown } = useFieldErrors(ids);
  // A new id per message: Orca misses text that changes in place
  const [announcement, setAnnouncementState] = useState({ id: 0, text: '' });
  const setAnnouncement = (text: string) => setAnnouncementState((a) => ({ id: a.id + 1, text }));
  const addRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const focusTarget = useRef<FocusTarget>(null);

  const errors = Object.fromEntries(links.map((l) => [l.id, validateLinkUrl(l.platformId, l.url)]));
  const unchanged = JSON.stringify(links) === JSON.stringify(saved.links);

  // Move focus once the added or removed card has (dis)appeared
  useEffect(() => {
    const target = focusTarget.current;
    focusTarget.current = null;
    if (target === 'add') addRef.current?.focus();
    else if (target) {
      const card = target === 'last' ? 'li:last-child' : `[data-link-id="${target.linkId}"]`;
      listRef.current?.querySelector<HTMLElement>(`${card} [role="combobox"]`)?.focus();
    }
  }, [links]);

  function add() {
    // The new link's id is only known after the reducer runs: it's the last card
    focusTarget.current = 'last';
    setAnnouncement('');
    dispatch({ type: 'add' });
  }

  function remove(index: number) {
    const next = links[index + 1] ?? links[index - 1];
    focusTarget.current = next ? { linkId: next.id } : 'add';
    setAnnouncement(`Link #${index + 1} removed`);
    dispatch({ type: 'remove', id: links[index].id });
  }

  function step(index: number, by: -1 | 1) {
    const to = index + by;
    dispatch({ type: 'move', from: index, to });
    const platform = getPlatform(links[index].platformId).name;
    setAnnouncement(`${platform} link moved to position ${to + 1} of ${links.length}.`);
  }

  function save() {
    if (!check(errors)) return;
    showToast(saveLinks() ? 'saved' : 'save-failed');
  }

  return (
    <EditorPage
      title="Customize your links"
      intro="Add/edit/remove links below and then share all your profiles with the world!"
      onSave={save}
      saveDisabled={unchanged}
    >
      <div className="links-page">
        <button
          ref={addRef}
          className="button button--secondary button--block"
          type="button"
          onClick={add}
        >
          + Add new link
        </button>
        {links.length === 0 ? (
          <div className="links-page__empty">
            <img
              className="links-page__illustration"
              src="/images/illustration-empty.svg"
              alt=""
              width="250"
              height="161"
            />
            <h2 className="links-page__empty-title">Let’s get you started</h2>
            <p>
              Use the “Add new link” button to get started. Once you have more than one link, you
              can reorder and edit them. We’re here to help you share your profiles with everyone!
            </p>
          </div>
        ) : (
          <SortableLinks
            links={links}
            onMove={(from, to) => dispatch({ type: 'move', from, to })}
            onAnnounce={setAnnouncement}
          >
            <ol ref={listRef} className="links-page__list">
              {links.map((link, index) => (
                <LinkCard
                  key={link.id}
                  ref={register(link.id)}
                  link={link}
                  number={index + 1}
                  error={shown(errors[link.id])}
                  onPlatformChange={(platformId) =>
                    dispatch({ type: 'setPlatform', id: link.id, platformId })
                  }
                  onUrlChange={(url) => dispatch({ type: 'setUrl', id: link.id, url })}
                  onRemove={() => remove(index)}
                  total={links.length}
                  onStep={(by) => step(index, by)}
                />
              ))}
            </ol>
          </SortableLinks>
        )}
        <p className="links-page__status" aria-live="polite" aria-atomic="true">
          <span key={announcement.id}>{announcement.text}</span>
        </p>
      </div>
    </EditorPage>
  );
}
