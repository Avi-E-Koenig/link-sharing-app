import type { CSSProperties } from 'react';
import type { Link } from '../data/userData.ts';
import { getPlatform } from '../domain/platforms.ts';
import './PlatformLink.scss';

/**
 * A link in the platform's colour: icon, name, arrow. In the editor's phone
 * mockup it's a plain picture of the link (`as="div"`); on the preview page
 * it's the real link.
 */
export function PlatformLink({
  link,
  as = 'a',
  size = 'large',
}: {
  link: Link;
  as?: 'a' | 'div';
  size?: 'small' | 'large';
}) {
  const platform = getPlatform(link.platformId);
  const className = [
    'platform-link',
    `platform-link--${size}`,
    platform.light && 'platform-link--light',
  ]
    .filter(Boolean)
    .join(' ');
  const style = {
    '--platform-color': platform.color,
    '--platform-icon': `url('/images/${platform.icon}')`,
  } as CSSProperties;

  const content = (
    <>
      <span className="platform-link__icon" />
      <span className="platform-link__name">{platform.name}</span>
      <span className="platform-link__arrow" />
    </>
  );

  return as === 'a' ? (
    <a className={className} style={style} href={link.url} target="_blank" rel="noreferrer">
      {content}
      <span className="platform-link__new-tab"> (opens in a new tab)</span>
    </a>
  ) : (
    <div className={className} style={style}>
      {content}
    </div>
  );
}
