import { Link, NavLink } from 'react-router';
import { useAuth } from '../auth/useAuth.ts';
import './EditorHeader.scss';

const TABS = [
  { to: '/', label: 'Links', icon: 'links' },
  { to: '/profile', label: 'Profile Details', icon: 'profile' },
] as const;

/**
 * Logo, the two editor tabs and the Preview link. On mobile the labels are
 * visually hidden (icons only, as designed) but still name the links.
 */
export function EditorHeader() {
  const { logOut } = useAuth();
  return (
    <header className="editor-header">
      <picture className="editor-header__brand">
        <source
          media="(min-width: 40em) and (min-width: 640px)"
          srcSet="/images/logo-devlinks-large.svg"
          width="146"
          height="32"
        />
        <img
          className="editor-header__logo"
          src="/images/logo-devlinks-small.svg"
          alt="devlinks"
          width="32"
          height="32"
        />
      </picture>
      <nav className="editor-header__nav" aria-label="Editor">
        <ul className="editor-header__tabs">
          {TABS.map((tab) => (
            <li key={tab.to}>
              <NavLink className="editor-header__tab" to={tab.to} end>
                <span className={`editor-header__icon editor-header__icon--${tab.icon}`} />
                <span className="editor-header__label">{tab.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="editor-header__actions">
        {/* Not in the design: the mock accounts need a way to switch (README) */}
        <button className="editor-header__log-out" type="button" onClick={logOut}>
          <span className="editor-header__icon editor-header__icon--log-out" />
          <span className="editor-header__log-out-label">Log out</span>
        </button>
        <Link className="button button--secondary editor-header__preview" to="/preview">
          <img
            className="editor-header__preview-icon"
            src="/images/icon-preview-header.svg"
            alt=""
            width="20"
            height="20"
          />
          <span className="editor-header__label">Preview</span>
        </Link>
      </div>
    </header>
  );
}
