import { Link } from 'react-router';
import { PlatformLink } from '../components/PlatformLink.tsx';
import { usePageHeading } from '../components/usePageHeading.ts';
import { useEditor } from '../editor/useEditor.ts';
import './PreviewPage.scss';

/**
 * What a visitor would see: the SAVED profile and links (drafts stay in the
 * editor). Front-end only, so the shared URL works in this browser alone.
 */
export function PreviewPage() {
  const { saved, showToast } = useEditor();
  const { profile, links } = saved;
  const name = `${profile.firstName} ${profile.lastName}`.trim();
  const heading = usePageHeading('Preview');
  const empty = !name && !profile.email && !profile.picture && links.length === 0;

  async function share() {
    try {
      await navigator.clipboard.writeText(new URL('/preview', window.location.origin).href);
      showToast('copied');
    } catch {
      showToast('copy-failed');
    }
  }

  return (
    <div className="preview">
      <header className="preview__header">
        <nav className="preview__nav" aria-label="Preview">
          <Link className="button button--secondary preview__action" to="/">
            Back to Editor
          </Link>
          <button className="button preview__action" type="button" onClick={share}>
            Share Link
          </button>
        </nav>
      </header>
      <main className="preview__card">
        {profile.picture && (
          <img className="preview__avatar" src={profile.picture} alt="" width="104" height="104" />
        )}
        <div className="preview__details">
          <h1
            className={name ? 'preview__name' : 'preview__name--hidden'}
            ref={heading}
            tabIndex={-1}
          >
            {name || 'Preview'}
          </h1>
          {profile.email && <p className="preview__email">{profile.email}</p>}
        </div>
        {empty && (
          <p className="preview__empty">
            Nothing to show yet. Add your links and profile details in the editor, then save.
          </p>
        )}
        {links.length > 0 && (
          <ul className="preview__links" aria-label="Links">
            {links.map((link) => (
              <li key={link.id}>
                <PlatformLink link={link} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
