import { linksReducer, newLink, type LinksState } from './linksReducer.ts';

const state = (urls: string[]): LinksState =>
  urls.map((url, i) => ({ id: String(i), platformId: 'github', url }));

describe('newLink', () => {
  it('picks the first platform not used yet', () => {
    expect(newLink([]).platformId).toBe('github');
    expect(newLink(state(['x'])).platformId).toBe('frontend-mentor');
  });

  it('gives each link its own id', () => {
    expect(newLink([]).id).not.toBe(newLink([]).id);
  });
});

describe('linksReducer', () => {
  it('adds a link at the end', () => {
    const next = linksReducer(state(['a']), { type: 'add' });
    expect(next).toHaveLength(2);
    expect(next[0].url).toBe('a');
  });

  it('removes a link by id', () => {
    expect(linksReducer(state(['a', 'b']), { type: 'remove', id: '0' })).toEqual([
      { id: '1', platformId: 'github', url: 'b' },
    ]);
  });

  it('changes a link platform or URL, leaving the others alone', () => {
    let next = linksReducer(state(['a', 'b']), {
      type: 'setPlatform',
      id: '1',
      platformId: 'gitlab',
    });
    next = linksReducer(next, { type: 'setUrl', id: '1', url: 'c' });
    expect(next).toEqual([
      { id: '0', platformId: 'github', url: 'a' },
      { id: '1', platformId: 'gitlab', url: 'c' },
    ]);
  });

  it.each([
    [0, 2, ['b', 'c', 'a']],
    [2, 0, ['c', 'a', 'b']],
    [1, 1, ['a', 'b', 'c']],
  ])('moves a link from %i to %i', (from, to, urls) => {
    const next = linksReducer(state(['a', 'b', 'c']), { type: 'move', from, to });
    expect(next.map((l) => l.url)).toEqual(urls);
  });

  it('ignores a move outside the list', () => {
    const before = state(['a', 'b']);
    expect(linksReducer(before, { type: 'move', from: 0, to: 5 })).toBe(before);
  });

  it('replaces the whole list (load or discard)', () => {
    expect(linksReducer(state(['a']), { type: 'reset', links: [] })).toEqual([]);
  });
});
