// The platforms a link can point to, with the URL shape each one accepts.

export type Platform = {
  id: string;
  name: string;
  /** file name in public/images */
  icon: string;
  /** preview button background; text is white unless `light` */
  color: string;
  light?: boolean;
  /** shown as the field's placeholder and used by the tests as a valid URL */
  example: string;
  /** host names that count as this platform (www. is always allowed) */
  hosts: readonly string[];
  /** the path (or, for subdomain profiles, the host) must match */
  path: RegExp;
  /** set when the profile is a subdomain, e.g. user.hashnode.dev */
  subdomainOf?: string;
};

const handle = '[A-Za-z0-9._-]+';

// Colours from the Figma preview list. Five are darkened so white text reaches
// WCAG AA 4.5:1 (listed in the README): Twitter, YouTube, Twitch, GitLab, Stack Overflow.
export const PLATFORMS: readonly Platform[] = [
  {
    id: 'github',
    name: 'GitHub',
    icon: 'icon-github.svg',
    color: '#1a1a1a',
    example: 'https://www.github.com/johnappleseed',
    hosts: ['github.com'],
    path: new RegExp(`^/${handle}/?$`),
  },
  {
    id: 'frontend-mentor',
    name: 'Frontend Mentor',
    icon: 'icon-frontend-mentor.svg',
    color: '#fff',
    light: true,
    example: 'https://www.frontendmentor.io/profile/johnappleseed',
    hosts: ['frontendmentor.io'],
    path: new RegExp(`^/profile/${handle}/?$`),
  },
  {
    id: 'twitter',
    name: 'Twitter',
    icon: 'icon-twitter.svg',
    color: '#147eac', // design #43b7e9, 2.3:1
    example: 'https://www.twitter.com/johnappleseed',
    hosts: ['twitter.com', 'x.com'],
    path: new RegExp(`^/${handle}/?$`),
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: 'icon-linkedin.svg',
    color: '#2d68ff',
    example: 'https://www.linkedin.com/in/johnappleseed',
    hosts: ['linkedin.com'],
    path: new RegExp(`^/in/${handle}/?$`),
  },
  {
    id: 'youtube',
    name: 'YouTube',
    icon: 'icon-youtube.svg',
    color: '#eb1616', // design #ee3939, 4.0:1
    example: 'https://www.youtube.com/@johnappleseed',
    hosts: ['youtube.com'],
    path: new RegExp(
      `^/(@${handle}|c/${handle}|channel/${handle}|user/${handle}|(?!watch$)${handle})/?$`,
    ),
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: 'icon-facebook.svg',
    color: '#2442ac',
    example: 'https://www.facebook.com/johnappleseed',
    hosts: ['facebook.com'],
    path: new RegExp(`^/${handle}/?$`),
  },
  {
    id: 'twitch',
    name: 'Twitch',
    icon: 'icon-twitch.svg',
    color: '#d913ae', // design #ee3fc8, 3.4:1
    example: 'https://www.twitch.tv/johnappleseed',
    hosts: ['twitch.tv'],
    path: new RegExp(`^/${handle}/?$`),
  },
  {
    id: 'devto',
    name: 'Dev.to',
    icon: 'icon-devto.svg',
    color: '#333',
    example: 'https://dev.to/johnappleseed',
    hosts: ['dev.to'],
    path: new RegExp(`^/${handle}/?$`),
  },
  {
    id: 'codewars',
    name: 'Codewars',
    icon: 'icon-codewars.svg',
    color: '#8a1a50',
    example: 'https://www.codewars.com/users/johnappleseed',
    hosts: ['codewars.com'],
    path: new RegExp(`^/users/${handle}/?$`),
  },
  {
    id: 'codepen',
    name: 'Codepen',
    icon: 'icon-codepen.svg',
    color: '#1a1a1a',
    example: 'https://codepen.io/johnappleseed',
    hosts: ['codepen.io'],
    path: new RegExp(`^/${handle}/?$`),
  },
  {
    id: 'freecodecamp',
    name: 'freeCodeCamp',
    icon: 'icon-freecodecamp.svg',
    color: '#302267',
    example: 'https://www.freecodecamp.org/johnappleseed',
    hosts: ['freecodecamp.org'],
    path: new RegExp(`^/${handle}/?$`),
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    icon: 'icon-gitlab.svg',
    color: '#dc3914', // design #eb4925, 3.8:1
    example: 'https://www.gitlab.com/johnappleseed',
    hosts: ['gitlab.com'],
    path: new RegExp(`^/${handle}/?$`),
  },
  {
    id: 'hashnode',
    name: 'Hashnode',
    icon: 'icon-hashnode.svg',
    color: '#0330d1',
    example: 'https://hashnode.com/@johnappleseed',
    hosts: ['hashnode.com'],
    path: new RegExp(`^/@${handle}/?$`),
    subdomainOf: 'hashnode.dev',
  },
  {
    id: 'stack-overflow',
    name: 'Stack Overflow',
    icon: 'icon-stack-overflow.svg',
    color: '#bd5b00', // design #ec7100, 3.0:1
    example: 'https://stackoverflow.com/users/12345/johnappleseed',
    hosts: ['stackoverflow.com'],
    path: new RegExp(`^/users/\\d+(/${handle})?/?$`),
  },
];

export function getPlatform(id: string): Platform {
  const platform = PLATFORMS.find((p) => p.id === id);
  if (!platform) throw new Error(`Unknown platform: ${id}`);
  return platform;
}

/** True when `value` is an http(s) profile URL on the platform's own site. */
export function isValidPlatformUrl(platformId: string, value: string): boolean {
  const platform = getPlatform(platformId);
  const text = value.trim();
  if (!/^https?:\/\/\S+$/.test(text)) return false;

  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return false;
  }
  const host = url.hostname.replace(/^www\./, '');

  if (platform.subdomainOf && host.endsWith(`.${platform.subdomainOf}`)) {
    const user = host.slice(0, -platform.subdomainOf.length - 1);
    return new RegExp(`^${handle}$`).test(user) && (url.pathname === '/' || url.pathname === '');
  }
  return platform.hosts.includes(host) && platform.path.test(url.pathname);
}
