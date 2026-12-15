import { PLATFORMS, getPlatform, isValidPlatformUrl } from './platforms.ts';

describe('PLATFORMS', () => {
  it('lists the 14 platforms in the design order, with unique ids', () => {
    expect(PLATFORMS.map((p) => p.name)).toEqual([
      'GitHub',
      'Frontend Mentor',
      'Twitter',
      'LinkedIn',
      'YouTube',
      'Facebook',
      'Twitch',
      'Dev.to',
      'Codewars',
      'Codepen',
      'freeCodeCamp',
      'GitLab',
      'Hashnode',
      'Stack Overflow',
    ]);
    expect(new Set(PLATFORMS.map((p) => p.id)).size).toBe(PLATFORMS.length);
  });

  it.each(PLATFORMS)('accepts the $name example URL', (platform) => {
    expect(isValidPlatformUrl(platform.id, platform.example)).toBe(true);
  });

  // Each platform against the next one's example: a real profile on the wrong site
  const pairs = PLATFORMS.map((p, i) => {
    const other = PLATFORMS[(i + 1) % PLATFORMS.length];
    return [p.name, other.name, p.id, other.example] as const;
  });
  it.each(pairs)('rejects for %s a profile from %s', (_name, _other, id, url) => {
    expect(isValidPlatformUrl(id, url)).toBe(false);
  });

  it.each(PLATFORMS)('rejects the $name example on a look-alike host', (platform) => {
    const url = new URL(platform.example);
    url.hostname = `${url.hostname}.evil.io`;
    expect(isValidPlatformUrl(platform.id, url.href)).toBe(false);
  });

  it('finds a platform by id', () => {
    expect(getPlatform('github').name).toBe('GitHub');
  });
});

describe('isValidPlatformUrl', () => {
  it.each([
    ['github', 'https://github.com/johnappleseed'],
    ['github', 'https://www.github.com/johnappleseed'],
    ['github', 'http://github.com/johnappleseed/'],
    ['frontend-mentor', 'https://www.frontendmentor.io/profile/johnappleseed'],
    ['twitter', 'https://x.com/johnappleseed'],
    ['linkedin', 'https://www.linkedin.com/in/john-appleseed'],
    ['youtube', 'https://www.youtube.com/@benwright'],
    ['youtube', 'https://www.youtube.com/benwright'],
    ['youtube', 'https://www.youtube.com/channel/UC123abc'],
    ['hashnode', 'https://johnappleseed.hashnode.dev'],
    ['hashnode', 'https://hashnode.com/@johnappleseed'],
    ['stack-overflow', 'https://stackoverflow.com/users/12345/johnappleseed'],
  ])('accepts %s profile %s', (id, url) => {
    expect(isValidPlatformUrl(id, url)).toBe(true);
  });

  it.each([
    ['github', ''],
    ['github', 'github.com/johnappleseed'],
    ['github', 'https://github.com/'],
    ['github', 'https://gitlab.com/johnappleseed'],
    ['github', 'https://github.com.evil.io/johnappleseed'],
    ['github', 'https://notgithub.com/johnappleseed'],
    ['github', 'ftp://github.com/johnappleseed'],
    ['github', 'https://github.com/john appleseed'],
    ['frontend-mentor', 'https://www.frontendmentor.io/johnappleseed'],
    ['linkedin', 'https://www.linkedin.com/company/acme'],
    ['stack-overflow', 'https://stackoverflow.com/questions/1/x'],
    ['youtube', 'https://www.youtube.com/watch?v=abc'],
  ])('rejects %s URL %j', (id, url) => {
    expect(isValidPlatformUrl(id, url)).toBe(false);
  });

  it('ignores surrounding spaces', () => {
    expect(isValidPlatformUrl('github', '  https://github.com/johnappleseed  ')).toBe(true);
  });
});
