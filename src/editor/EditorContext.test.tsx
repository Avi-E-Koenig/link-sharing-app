import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { loadUserData, saveUserData, type UserData } from '../data/userData.ts';
import * as userData from '../data/userData.ts';
import { EditorProvider } from './EditorContext.tsx';
import { useEditor } from './useEditor.ts';

const USER = 'ben@example.com';
const saved: UserData = {
  links: [{ id: 'a', platformId: 'github', url: 'https://github.com/ben' }],
  profile: { firstName: 'Ben', lastName: 'Wright', email: '', picture: null },
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <EditorProvider user={USER}>{children}</EditorProvider>
);

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  saveUserData(USER, saved);
});

it('starts the drafts from the saved data', () => {
  const { result } = renderHook(useEditor, { wrapper });
  expect(result.current.links).toEqual(saved.links);
  expect(result.current.profile).toEqual(saved.profile);
  expect(result.current.saved).toEqual(saved);
});

it('keeps draft changes out of storage until saved', () => {
  const { result } = renderHook(useEditor, { wrapper });
  act(() => {
    result.current.dispatch({ type: 'add' });
    result.current.updateProfile({ firstName: 'Benjamin' });
  });

  expect(result.current.links).toHaveLength(2);
  expect(result.current.profile.firstName).toBe('Benjamin');
  expect(result.current.saved).toEqual(saved);
  expect(loadUserData(USER)).toEqual(saved);
});

it('saves the links without the unsaved profile draft', () => {
  const { result } = renderHook(useEditor, { wrapper });
  act(() => {
    result.current.dispatch({ type: 'remove', id: 'a' });
    result.current.updateProfile({ firstName: 'Benjamin' });
  });
  act(() => {
    expect(result.current.saveLinks()).toBe(true);
  });

  const expected = { ...saved, links: [] };
  expect(loadUserData(USER)).toEqual(expected);
  expect(result.current.saved).toEqual(expected);
  expect(result.current.profile.firstName).toBe('Benjamin');
});

it('saves the profile without the unsaved links draft', () => {
  const { result } = renderHook(useEditor, { wrapper });
  act(() => {
    result.current.dispatch({ type: 'remove', id: 'a' });
    result.current.updateProfile({ firstName: 'Benjamin' });
  });
  act(() => {
    expect(result.current.saveProfile()).toBe(true);
  });

  const expected = { ...saved, profile: { ...saved.profile, firstName: 'Benjamin' } };
  expect(loadUserData(USER)).toEqual(expected);
  expect(result.current.links).toEqual([]);
});

it('trims the saved text fields', () => {
  const { result } = renderHook(useEditor, { wrapper });
  act(() => {
    result.current.dispatch({ type: 'setUrl', id: 'a', url: '  https://github.com/ben2 ' });
    result.current.updateProfile({ firstName: ' Ben ', email: ' ben@example.com ' });
  });
  act(() => {
    result.current.saveLinks();
    result.current.saveProfile();
  });

  const stored = loadUserData(USER);
  expect(stored.links[0].url).toBe('https://github.com/ben2');
  expect(stored.profile.firstName).toBe('Ben');
  expect(stored.profile.email).toBe('ben@example.com');
});

it('reports a failed save and keeps the old saved data', () => {
  vi.spyOn(userData, 'saveUserData').mockReturnValue(false);
  const { result } = renderHook(useEditor, { wrapper });
  act(() => result.current.updateProfile({ firstName: 'Benjamin' }));
  act(() => {
    expect(result.current.saveProfile()).toBe(false);
  });

  expect(result.current.saved).toEqual(saved);
  expect(result.current.profile.firstName).toBe('Benjamin');
});

it('needs a provider', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => renderHook(useEditor)).toThrow(/EditorProvider/);
});
