import { readJson, writeJson } from './storage.ts';

const isNumberList = (v: unknown): v is number[] =>
  Array.isArray(v) && v.every((n) => typeof n === 'number');

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('readJson', () => {
  it('returns the stored value when it has the right shape', () => {
    localStorage.setItem('k', '[1,2]');
    expect(readJson('k', isNumberList, [])).toEqual([1, 2]);
  });

  it.each([
    ['missing', null],
    ['not JSON', '{oops'],
    ['the wrong shape', '{"a":1}'],
  ])('falls back when the value is %s', (_, raw) => {
    if (raw !== null) localStorage.setItem('k', raw);
    expect(readJson('k', isNumberList, [9])).toEqual([9]);
  });
});

describe('writeJson', () => {
  it('stores JSON and reports success', () => {
    expect(writeJson('k', [1])).toBe(true);
    expect(localStorage.getItem('k')).toBe('[1]');
  });

  it('reports failure when the browser refuses, e.g. a full quota', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(writeJson('k', [1])).toBe(false);
  });
});
