import { PlatformLink } from '../components/PlatformLink.tsx';
import { useEditor } from './useEditor.ts';
import './PhoneMockup.scss';

/** The phone illustration has five link slots drawn in; more links scroll. */
const SLOTS = 5;

/**
 * Desktop only: the drafts as they'd look on a phone, updating as the user
 * types. The illustration already draws the empty placeholders (avatar, name
 * bars, link slots), so each part covers its placeholder once it has content.
 * Hidden from screen readers, as it repeats the form next to it.
 */
export function PhoneMockup() {
  const { links, profile } = useEditor();
  const name = `${profile.firstName} ${profile.lastName}`.trim();
  const email = profile.email.trim();

  return (
    <div className="phone" aria-hidden="true" data-testid="phone-mockup">
      {profile.picture && <img className="phone__avatar" src={profile.picture} alt="" />}
      {(name || email) && (
        <div className="phone__details">
          {name && <p className="phone__name">{name}</p>}
          {email && <p className="phone__email">{email}</p>}
        </div>
      )}
      {links.length > 0 && (
        <div
          className={['phone__links', links.length > SLOTS && 'phone__links--scroll']
            .filter(Boolean)
            .join(' ')}
          tabIndex={-1}
        >
          {links.map((link) => (
            <PlatformLink key={link.id} link={link} as="div" size="small" />
          ))}
        </div>
      )}
    </div>
  );
}
