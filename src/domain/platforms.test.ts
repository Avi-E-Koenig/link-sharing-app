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

  it('gives every platform an example URL that passes its own check', () => {
    for (const platform of PLATFORMS) {
      expect(isValidPlatformUrl(platform.id, platform.example), platform.name).toBe(true);
    }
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
